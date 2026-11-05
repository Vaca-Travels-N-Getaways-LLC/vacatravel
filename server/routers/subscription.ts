import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { getUserByOpenId, updateUserStripeIdentifiers } from "../db";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";
import { getStripe, memberStatus, trialHistory, isPlannerSubscription } from "../membership";
import { plannerCheckout } from "../plannerCheckout";
import { EXPEDITIONS_PARTNER_URL, PLANNER_TRIAL_DAYS, STRIPE_TEST_MODE, SUBSCRIPTION_PLAN_LIST } from "../products";

function requestOrigin(req: { protocol: string; headers: Record<string, unknown> }) {
  const raw = typeof req.headers.origin === "string" ? req.headers.origin : `${req.protocol}://${req.headers.host ?? ""}`;
  let url: URL;
  try { url = new URL(raw); } catch { throw new TRPCError({ code: "BAD_REQUEST", message: "Unable to determine request origin" }); }
  if (url.username || url.password || (url.protocol !== "https:" && !["localhost", "127.0.0.1"].includes(url.hostname))) throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid checkout origin" });
  return url.origin;
}
async function account(openId: string) {
  const user = await getUserByOpenId(openId);
  if (!user) throw new TRPCError({ code: "NOT_FOUND", message: "User account not found" });
  return user;
}

export const subscriptionRouter = router({
  plans: publicProcedure.query(() => ({ plans: SUBSCRIPTION_PLAN_LIST, trialDays: PLANNER_TRIAL_DAYS, isTestMode: STRIPE_TEST_MODE })),
  status: protectedProcedure.query(async ({ ctx }) => {
    const user = await account(ctx.user.openId);
    try {
      const status = await memberStatus(user);
      const history = user.role === "admin" ? { eligible: false } : await trialHistory(getStripe(), user);
      return { ...status, trialEligible: history.eligible };
    } catch {
      return { hasAccess: false, status: "unavailable", planKey: null, cancelAtPeriodEnd: false, trialEnd: null, trialEligible: false };
    }
  }),
  createCheckout: protectedProcedure
    .input(z.object({ priceId: z.string(), acceptedTerms: z.literal(true) }).strict())
    .mutation(async ({ ctx, input }) => plannerCheckout(await account(ctx.user.openId), input.priceId, requestOrigin(ctx.req as unknown as { protocol: string; headers: Record<string, unknown> }))),
  confirmCheckout: protectedProcedure
    .input(z.object({ sessionId: z.string().startsWith("cs_") }))
    .mutation(async ({ ctx, input }) => {
      const user = await account(ctx.user.openId);
      const stripe = getStripe();
      const session = await stripe.checkout.sessions.retrieve(input.sessionId);
      if (session.client_reference_id !== String(user.id) || session.mode !== "subscription") throw new TRPCError({ code: "FORBIDDEN", message: "This checkout session does not belong to your account" });
      const stripeCustomerId = typeof session.customer === "string" ? session.customer : session.customer?.id;
      const stripeSubscriptionId = typeof session.subscription === "string" ? session.subscription : session.subscription?.id;
      if (!stripeCustomerId || !stripeSubscriptionId || session.status !== "complete") throw new TRPCError({ code: "BAD_REQUEST", message: "Checkout is not complete" });
      if (user.stripeCustomerId && user.stripeCustomerId !== stripeCustomerId) throw new TRPCError({ code: "FORBIDDEN", message: "Checkout billing account mismatch" });
      if (user.stripeSubscriptionId && user.stripeSubscriptionId !== stripeSubscriptionId) {
        const current = await stripe.subscriptions.retrieve(user.stripeSubscriptionId);
        if (!["canceled", "incomplete_expired"].includes(current.status)) throw new TRPCError({ code: "CONFLICT", message: "A different membership is already linked to this account." });
      }
      const subscription = await stripe.subscriptions.retrieve(stripeSubscriptionId);
      if (!isPlannerSubscription(subscription)) throw new TRPCError({ code: "BAD_REQUEST", message: "This is not a planner subscription" });
      await updateUserStripeIdentifiers(user.id, { stripeCustomerId, stripeSubscriptionId });
      if (session.metadata?.intro_trial === "true") await stripe.customers.update(stripeCustomerId, { metadata: { planner_trial_used: "true" } });
      return { confirmed: true } as const;
    }),
  // Expedition booking remains public; membership applies to private planner editing.
  openPlanner: publicProcedure.mutation(() => ({ url: EXPEDITIONS_PARTNER_URL })),
  createPortal: protectedProcedure.mutation(async ({ ctx }) => {
    const user = await account(ctx.user.openId);
    if (!user.stripeCustomerId) throw new TRPCError({ code: "BAD_REQUEST", message: "No billing profile found" });
    const session = await getStripe().billingPortal.sessions.create({ customer: user.stripeCustomerId, return_url: `${requestOrigin(ctx.req as unknown as { protocol: string; headers: Record<string, unknown> })}/book-it-yourself#membership` });
    return { url: session.url };
  }),
});
