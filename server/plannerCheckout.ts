import { createHash } from "node:crypto";
import { TRPCError } from "@trpc/server";
import type { User } from "../drizzle/schema";
import { updateUserStripeIdentifiers } from "./db";
import { getStripe, trialHistory } from "./membership";
import { PLANNER_TRIAL_DAYS, SUBSCRIPTION_PLAN_LIST } from "./products";

export async function plannerCheckout(user: User, priceId: string, origin: string) {
  const plan = SUBSCRIPTION_PLAN_LIST.find(item => item.priceId === priceId);
  if (!plan) throw new TRPCError({ code: "BAD_REQUEST", message: "Unknown planner plan" });
  if (!user.email) throw new TRPCError({ code: "BAD_REQUEST", message: "A verified account email is required" });
  const stripe = getStripe();
  const price = await stripe.prices.retrieve(plan.priceId);
  if (!price.active || price.unit_amount !== plan.unitAmount || price.currency !== plan.currency || price.recurring?.interval !== plan.interval || price.recurring.interval_count !== 1) {
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "The selected plan is unavailable. Please contact Vaca Travels." });
  }
  const history = await trialHistory(stripe, user);
  if (history.hasExistingMembership) throw new TRPCError({ code: "CONFLICT", message: "You already have a planner subscription. Manage your existing membership instead." });
  let customer = history.linkedCustomer;
  if (!customer) {
    // Stable key prevents parallel first-checkout requests creating two customers.
    const identity = createHash("sha256").update(user.email.trim().toLowerCase()).digest("hex");
    customer = await stripe.customers.create({
      email: user.email.trim().toLowerCase(), name: user.name ?? undefined,
      metadata: { user_id: String(user.id), planner_customer: "true" },
    }, { idempotencyKey: `planner-customer-v2:${identity}` });
    await updateUserStripeIdentifiers(user.id, { stripeCustomerId: customer.id });
  }
  // Reuse an outstanding checkout rather than issuing a second trial session.
  const sessions = await stripe.checkout.sessions.list({ customer: customer.id, limit: 100 });
  const open = sessions.data.find(session => session.mode === "subscription" && session.status === "open" && session.metadata?.planner_membership === "true");
  if (open) {
    if (open.client_reference_id !== String(user.id)) throw new TRPCError({ code: "CONFLICT", message: "A checkout is already in progress for this billing account." });
    if (open.metadata?.plan_key !== plan.key) throw new TRPCError({ code: "CONFLICT", message: "Finish or let your existing checkout expire before choosing a different plan." });
    if (!open.url) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Checkout is unavailable" });
    return { url: open.url, trialDays: open.metadata?.intro_trial === "true" ? PLANNER_TRIAL_DAYS : 0 };
  }
  const metadata = {
    user_id: String(user.id), customer_email: user.email, customer_name: user.name ?? "",
    planner_membership: "true", plan_key: plan.key, intro_trial: String(history.eligible),
    terms_accepted: "true", terms_version: "2026-11-05",
  };
  const latest = sessions.data[0]?.id ?? "first";
  const session = await stripe.checkout.sessions.create({
    mode: "subscription", customer: customer.id,
    client_reference_id: String(user.id), metadata,
    line_items: [{ price: plan.priceId, quantity: 1 }],
    allow_promotion_codes: true,
    payment_method_collection: "always",
    subscription_data: {
      metadata,
      ...(history.eligible ? { trial_period_days: PLANNER_TRIAL_DAYS, trial_settings: { end_behavior: { missing_payment_method: "cancel" as const } } } : {}),
    },
    custom_text: { submit: { message: history.eligible
      ? `30 days free, then $${plan.unitAmount / 100}/${plan.interval}. Automatically renews unless canceled before the trial ends. Travel purchases are separate.`
      : `$${plan.unitAmount / 100}/${plan.interval}, automatically renewing unless canceled. Introductory trial already used. Travel purchases are separate.` } },
    success_url: `${origin}/book-it-yourself?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/book-it-yourself?checkout=cancelled#membership`,
  }, { idempotencyKey: `planner-checkout-v2:${customer.id}:${latest}:${history.eligible ? "trial" : "paid"}` });
  if (!session.url) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Checkout is unavailable" });
  return { url: session.url, trialDays: history.eligible ? PLANNER_TRIAL_DAYS : 0 };
}
