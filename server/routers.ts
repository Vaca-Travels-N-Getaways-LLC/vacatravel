import { COOKIE_NAME } from "@shared/const";
import { TRPCError } from "@trpc/server";
import Stripe from "stripe";
import { z } from "zod";
import { getUserByOpenId, updateUserStripeIdentifiers } from "./db";
import { getSessionCookieOptions } from "./_core/cookies";
import { ENV } from "./_core/env";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { EXPEDITIONS_PARTNER_URL, getPlanByPriceId, STRIPE_TEST_MODE, SUBSCRIPTION_PLAN_LIST } from "./products";
import { plannerRouter } from "./routers/planner";

function getStripe() {
  if (!ENV.stripeSecretKey) {
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Stripe is not configured" });
  }
  return new Stripe(ENV.stripeSecretKey);
}

function requestOrigin(req: { protocol: string; headers: Record<string, unknown> }) {
  const origin = req.headers.origin;
  if (typeof origin === "string") return origin;
  const host = req.headers.host;
  if (typeof host === "string") return `${req.protocol}://${host}`;
  throw new TRPCError({ code: "BAD_REQUEST", message: "Unable to determine request origin" });
}

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),
  planner: plannerRouter,
  subscription: router({
    plans: publicProcedure.query(() =>
      SUBSCRIPTION_PLAN_LIST.map(({ priceId, ...plan }) => ({ ...plan, priceId, testMode: STRIPE_TEST_MODE }))
    ),
    status: protectedProcedure.query(async ({ ctx }) => {
      const user = await getUserByOpenId(ctx.user.openId);
      if (!user) throw new TRPCError({ code: "NOT_FOUND", message: "User account not found" });
      if (user.role === "admin") {
        return { hasAccess: true, status: "admin", planKey: "owner", cancelAtPeriodEnd: false };
      }
      if (!user.stripeSubscriptionId) {
        return { hasAccess: false, status: "none", planKey: null, cancelAtPeriodEnd: false };
      }

      try {
        const subscription = await getStripe().subscriptions.retrieve(user.stripeSubscriptionId);
        const plan = getPlanByPriceId(subscription.items.data[0]?.price.id ?? "");
        const hasAccess = subscription.status === "active" || subscription.status === "trialing";
        return {
          hasAccess,
          status: subscription.status,
          planKey: plan?.key ?? null,
          cancelAtPeriodEnd: subscription.cancel_at_period_end,
        };
      } catch (error) {
        console.error("[Subscription] Status lookup failed", error);
        return { hasAccess: false, status: "unavailable", planKey: null, cancelAtPeriodEnd: false };
      }
    }),
    createCheckout: protectedProcedure
      .input(z.object({ priceId: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const plan = getPlanByPriceId(input.priceId);
        if (!plan) throw new TRPCError({ code: "BAD_REQUEST", message: "Unknown subscription plan" });

        const user = await getUserByOpenId(ctx.user.openId);
        if (!user) throw new TRPCError({ code: "NOT_FOUND", message: "User account not found" });

        const stripe = getStripe();
        if (user.stripeSubscriptionId) {
          try {
            const existing = await stripe.subscriptions.retrieve(user.stripeSubscriptionId);
            if (existing.status === "active" || existing.status === "trialing") {
              throw new TRPCError({ code: "CONFLICT", message: "You already have an active planner subscription" });
            }
          } catch (error) {
            if (error instanceof TRPCError) throw error;
            console.warn("[Subscription] Stored subscription could not be verified; continuing to checkout");
          }
        }

        let customerId = user.stripeCustomerId;
        if (!customerId) {
          const customer = await stripe.customers.create({
            email: user.email ?? undefined,
            name: user.name ?? undefined,
            metadata: { user_id: String(user.id) },
          });
          customerId = customer.id;
          await updateUserStripeIdentifiers(user.id, { stripeCustomerId: customerId });
        }

        const origin = requestOrigin(ctx.req as unknown as { protocol: string; headers: Record<string, unknown> });
        const session = await stripe.checkout.sessions.create({
          mode: "subscription",
          customer: customerId,
          line_items: [{ price: plan.priceId, quantity: 1 }],
          allow_promotion_codes: true,
          client_reference_id: String(user.id),
          metadata: {
            user_id: String(user.id),
            customer_email: user.email ?? "",
            customer_name: user.name ?? "",
          },
          subscription_data: { metadata: { user_id: String(user.id) } },
          success_url: `${origin}/book-it-yourself?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${origin}/book-it-yourself?checkout=cancelled`,
        });

        if (!session.url) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Checkout URL unavailable" });
        return { url: session.url };
      }),
    confirmCheckout: protectedProcedure
      .input(z.object({ sessionId: z.string().startsWith("cs_") }))
      .mutation(async ({ ctx, input }) => {
        const user = await getUserByOpenId(ctx.user.openId);
        if (!user) throw new TRPCError({ code: "NOT_FOUND", message: "User account not found" });

        const session = await getStripe().checkout.sessions.retrieve(input.sessionId);
        if (session.client_reference_id !== String(user.id) || session.mode !== "subscription") {
          throw new TRPCError({ code: "FORBIDDEN", message: "This checkout session does not belong to your account" });
        }

        const stripeCustomerId = typeof session.customer === "string" ? session.customer : session.customer?.id;
        const stripeSubscriptionId = typeof session.subscription === "string" ? session.subscription : session.subscription?.id;
        if (!stripeCustomerId || !stripeSubscriptionId || session.status !== "complete") {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Checkout is not complete" });
        }

        await updateUserStripeIdentifiers(user.id, { stripeCustomerId, stripeSubscriptionId });
        return { confirmed: true } as const;
      }),
    openPlanner: protectedProcedure.mutation(async ({ ctx }) => {
      const user = await getUserByOpenId(ctx.user.openId);
      if (!user) throw new TRPCError({ code: "NOT_FOUND", message: "User account not found" });
      if (user.role === "admin") return { url: EXPEDITIONS_PARTNER_URL };
      if (!user.stripeSubscriptionId) {
        throw new TRPCError({ code: "FORBIDDEN", message: "An active planner subscription is required" });
      }

      const subscription = await getStripe().subscriptions.retrieve(user.stripeSubscriptionId);
      if (subscription.status !== "active" && subscription.status !== "trialing") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Your planner subscription is not active" });
      }

      return { url: EXPEDITIONS_PARTNER_URL };
    }),
    createPortal: protectedProcedure.mutation(async ({ ctx }) => {
      const user = await getUserByOpenId(ctx.user.openId);
      if (!user?.stripeCustomerId) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "No billing profile found" });
      }
      const origin = requestOrigin(ctx.req as unknown as { protocol: string; headers: Record<string, unknown> });
      const session = await getStripe().billingPortal.sessions.create({
        customer: user.stripeCustomerId,
        return_url: `${origin}/book-it-yourself`,
      });
      return { url: session.url };
    }),
  }),
});

export type AppRouter = typeof appRouter;
