import { COOKIE_NAME } from "@shared/const";
import { TRPCError } from "@trpc/server";
import Stripe from "stripe";
import { z } from "zod";
import { getUserByOpenId, updateUserStripeIdentifiers } from "./db";
import { getSessionCookieOptions } from "./_core/cookies";
import { ENV } from "./_core/env";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { EXPEDITIONS_PARTNER_URL, getPlanByPriceId } from "./products";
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
  booking: router({
    partner: publicProcedure.query(() => ({ url: EXPEDITIONS_PARTNER_URL })),
  }),
  subscription: router({
    // Retired website offer catalog. Existing Stripe subscriptions are untouched.
    plans: publicProcedure.query(() => []),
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
    // Prevent stale pages from starting a new paid Book It Yourself subscription.
    createCheckout: protectedProcedure
      .input(z.object({ priceId: z.string() }))
      .mutation(() => {
        throw new TRPCError({
          code: "METHOD_NOT_SUPPORTED",
          message: "Book It Yourself subscriptions are no longer offered. Booking access is public.",
        });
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
    // Compatibility endpoint for existing links; no account or payment is required.
    openPlanner: publicProcedure.mutation(() => ({ url: EXPEDITIONS_PARTNER_URL })),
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
