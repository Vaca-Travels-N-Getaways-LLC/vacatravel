export const STRIPE_TEST_MODE = process.env.STRIPE_SECRET_KEY?.startsWith("sk_test_") ?? false;
export const PLANNER_TRIAL_DAYS = 30;

export const SUBSCRIPTION_PLANS = {
  monthly: {
    key: "monthly",
    name: "Planner Monthly",
    description: "Save and edit trips and private planning notes in your personal travel planner.",
    priceId: STRIPE_TEST_MODE ? "price_1UCL0gISj1hw03gw6oRq2TyN" : "price_1TcYgPFpYSXZ00y3KPfdsL9U",
    unitAmount: 9_900,
    currency: "usd",
    interval: "month",
  },
  annual: {
    key: "annual",
    name: "Planner Annual",
    description: "Annual membership for saving and editing trips and private planning notes.",
    priceId: STRIPE_TEST_MODE ? "price_1UCL0gISj1hw03gwNUBHYzt5" : "price_1U2nnpFpYSXZ00y3vgRJAwyV",
    unitAmount: 25_000,
    currency: "usd",
    interval: "year",
  },
} as const;

export { EXPEDITIONS_PARTNER_URL } from "../shared/booking";
export type SubscriptionPlan = (typeof SUBSCRIPTION_PLANS)[keyof typeof SUBSCRIPTION_PLANS];
export const SUBSCRIPTION_PLAN_LIST: SubscriptionPlan[] = Object.values(SUBSCRIPTION_PLANS);
// Recognize historical IDs as well as the currently configured environment's IDs.
const PRICE_KEYS = {
  price_1UCL0gISj1hw03gw6oRq2TyN: "monthly",
  price_1TcYgPFpYSXZ00y3KPfdsL9U: "monthly",
  price_1UCL0gISj1hw03gwNUBHYzt5: "annual",
  price_1U2nnpFpYSXZ00y3vgRJAwyV: "annual",
} as const;
export function getPlanByPriceId(priceId: string) {
  const key = PRICE_KEYS[priceId as keyof typeof PRICE_KEYS];
  return key ? SUBSCRIPTION_PLANS[key] : null;
}
