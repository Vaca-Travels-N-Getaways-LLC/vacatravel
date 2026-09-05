export const SUBSCRIPTION_PLANS = {
  monthly: {
    key: "monthly",
    name: "Planner Monthly",
    description: "Subscriber access to the Book It Yourself travel planner.",
    priceId: "price_1TcYgPFpYSXZ00y3KPfdsL9U",
    unitAmount: 9_900,
    currency: "usd",
    interval: "month",
  },
  annual: {
    key: "annual",
    name: "Planner Annual",
    description: "Annual subscriber access to the Book It Yourself travel planner.",
    priceId: "price_1U2nnpFpYSXZ00y3vgRJAwyV",
    unitAmount: 25_000,
    currency: "usd",
    interval: "year",
  },
} as const;

export const EXPEDITIONS_PARTNER_URL =
  "https://www.expeditions.com?insider=g285k-vaca-travels--getaways-llc";

export type SubscriptionPlan = (typeof SUBSCRIPTION_PLANS)[keyof typeof SUBSCRIPTION_PLANS];

export const SUBSCRIPTION_PLAN_LIST: SubscriptionPlan[] = Object.values(SUBSCRIPTION_PLANS);

export function getPlanByPriceId(priceId: string) {
  return SUBSCRIPTION_PLAN_LIST.find(plan => plan.priceId === priceId) ?? null;
}
