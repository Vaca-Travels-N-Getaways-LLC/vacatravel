import Stripe from "stripe";
import { TRPCError } from "@trpc/server";
import type { User } from "../drizzle/schema";
import { ENV } from "./_core/env";
import { getPlanByPriceId } from "./products";

export function getStripe() {
  if (!ENV.stripeSecretKey) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Stripe is not configured" });
  return new Stripe(ENV.stripeSecretKey);
}

export function isPlannerSubscription(subscription: Stripe.Subscription) {
  return subscription.metadata?.planner_membership === "true" ||
    subscription.items.data.some(item => Boolean(getPlanByPriceId(item.price.id)));
}
export function membershipHasAccess(subscription: Stripe.Subscription) {
  return isPlannerSubscription(subscription) && ["active", "trialing"].includes(subscription.status);
}

export async function memberStatus(user: User) {
  if (user.role === "admin") return { hasAccess: true, status: "admin", planKey: "owner", cancelAtPeriodEnd: false, trialEnd: null as number | null };
  if (!user.stripeSubscriptionId) return { hasAccess: false, status: "none", planKey: null, cancelAtPeriodEnd: false, trialEnd: null as number | null };
  // A failed Stripe lookup must not grant editing access.
  const subscription = await getStripe().subscriptions.retrieve(user.stripeSubscriptionId);
  return {
    hasAccess: membershipHasAccess(subscription),
    status: subscription.status,
    planKey: getPlanByPriceId(subscription.items.data[0]?.price.id ?? "")?.key ?? null,
    cancelAtPeriodEnd: subscription.cancel_at_period_end,
    trialEnd: subscription.trial_end ? subscription.trial_end * 1000 : null,
  };
}

export async function requireMembership(user: User) {
  if (!(await memberStatus(user)).hasAccess) {
    throw new TRPCError({ code: "FORBIDDEN", message: "An active planner membership or 30-day trial is required to save or edit. Your existing trips and notes remain available to view." });
  }
}

// Stripe is the source of trial history. Search both the linked customer and
// customers with the same verified sign-in email so a new local account cannot
// reuse an earlier planner trial under that email. No billing mutations here.
export async function trialHistory(stripe: Stripe, user: User) {
  const customers = new Map<string, Stripe.Customer>();
  if (user.stripeCustomerId) {
    const linked = await stripe.customers.retrieve(user.stripeCustomerId);
    if (!linked.deleted) customers.set(linked.id, linked);
  }
  if (user.email) {
    for await (const customer of stripe.customers.list({ email: user.email.trim().toLowerCase(), limit: 100 })) {
      customers.set(customer.id, customer);
    }
  }
  let eligible = true;
  let hasExistingMembership = false;
  for (const customer of Array.from(customers.values())) {
    if (customer.metadata?.planner_trial_used === "true") eligible = false;
    for await (const subscription of stripe.subscriptions.list({ customer: customer.id, status: "all", limit: 100 })) {
      if (!isPlannerSubscription(subscription)) continue;
      eligible = false; // One introductory trial per customer/account, not per plan.
      if (!["canceled", "incomplete_expired"].includes(subscription.status)) hasExistingMembership = true;
    }
  }
  if (user.stripeSubscriptionId) {
    const subscription = await stripe.subscriptions.retrieve(user.stripeSubscriptionId);
    if (isPlannerSubscription(subscription)) {
      eligible = false;
      if (!["canceled", "incomplete_expired"].includes(subscription.status)) hasExistingMembership = true;
    }
  }
  return { eligible, hasExistingMembership, linkedCustomer: user.stripeCustomerId ? customers.get(user.stripeCustomerId) ?? null : null };
}
