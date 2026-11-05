import { beforeEach, describe, expect, it, vi } from "vitest";
import type Stripe from "stripe";
import type { User } from "../drizzle/schema";
import type { TrpcContext } from "./_core/context";
import { EXPEDITIONS_PARTNER_URL } from "../shared/booking";

// Every Stripe endpoint and persistence operation is a local mock. Never instantiate
// the real SDK, read real credentials, or connect to a database in this suite.
const mocks = vi.hoisted(() => {
  const stripe = {
    prices: { retrieve: vi.fn() },
    customers: { retrieve: vi.fn(), list: vi.fn(), create: vi.fn(), update: vi.fn() },
    subscriptions: { retrieve: vi.fn(), list: vi.fn() },
    checkout: { sessions: { list: vi.fn(), create: vi.fn(), retrieve: vi.fn() } },
    billingPortal: { sessions: { create: vi.fn() } },
  };
  return {
    stripe,
    stripeConstructor: vi.fn(() => stripe),
    db: {
      getUserByOpenId: vi.fn(), updateUserStripeIdentifiers: vi.fn(),
      listSavedTrips: vi.fn(), listPlanningNotes: vi.fn(),
      createSavedTrip: vi.fn(), updateSavedTrip: vi.fn(), deleteSavedTrip: vi.fn(),
      createPlanningNote: vi.fn(), updatePlanningNote: vi.fn(), deletePlanningNote: vi.fn(),
    },
  };
});
vi.mock("stripe", () => ({ default: mocks.stripeConstructor }));
vi.mock("./db", () => mocks.db);
vi.mock("./_core/env", () => ({ ENV: { stripeSecretKey: "sk_test_local_mock_only", stripeWebhookSecret: "whsec_mock_only" } }));
import { appRouter } from "./routers";
import { memberStatus, membershipHasAccess, requireMembership, trialHistory } from "./membership";
import { plannerCheckout } from "./plannerCheckout";
import { getPlanByPriceId, PLANNER_TRIAL_DAYS, STRIPE_TEST_MODE, SUBSCRIPTION_PLANS } from "./products";

const { stripe, db, stripeConstructor } = mocks;
const fixedDate = new Date("2026-11-05T12:00:00.000Z");
const mockUser: User = {
  id: 42, openId: "mock-traveler", name: "Mock traveler", email: "test@example.invalid",
  loginMethod: "manus", role: "user", stripeCustomerId: null, stripeSubscriptionId: null,
  createdAt: fixedDate, updatedAt: fixedDate, lastSignedIn: fixedDate,
};
function user(overrides: Partial<User> = {}): User { return { ...mockUser, ...overrides }; }
function context(signedIn = true): TrpcContext {
  return {
    user: signedIn ? mockUser : null,
    req: { protocol: "https", headers: { host: "example.test" } } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}
function caller(signedIn = true) { return appRouter.createCaller(context(signedIn)); }
function customer(id = "cus_mock", metadata: Record<string, string> = {}) {
  return { id, email: mockUser.email, metadata, deleted: false };
}
function subscription(status: Stripe.Subscription.Status = "trialing", overrides: Record<string, unknown> = {}) {
  return {
    id: "sub_mock", status, customer: "cus_mock", metadata: { planner_membership: "true" },
    items: { data: [{ price: { id: SUBSCRIPTION_PLANS.monthly.priceId } }] },
    cancel_at_period_end: false, trial_end: 1_794_211_200, ...overrides,
  } as unknown as Stripe.Subscription;
}
// Stripe's list responses are async iterable, including subsequent pages.
function page<T>(data: T[], laterPages: T[] = []) {
  return { data, async *[Symbol.asyncIterator]() { yield* data; yield* laterPages; } };
}
function openSession(overrides: Record<string, unknown> = {}) {
  return {
    id: "cs_mock_open", mode: "subscription", status: "open", url: "https://checkout.example.invalid/existing",
    customer: "cus_mock", client_reference_id: "42",
    metadata: { planner_membership: "true", plan_key: "monthly", intro_trial: "true" },
    ...overrides,
  };
}
function completeSession(overrides: Record<string, unknown> = {}) {
  return {
    ...openSession(), id: "cs_mock_complete", status: "complete", subscription: "sub_mock",
    ...overrides,
  };
}
function noBillingWrites() {
  expect(stripe.customers.create).not.toHaveBeenCalled();
  expect(stripe.customers.update).not.toHaveBeenCalled();
  expect(stripe.checkout.sessions.create).not.toHaveBeenCalled();
  expect(stripe.billingPortal.sessions.create).not.toHaveBeenCalled();
  expect(db.updateUserStripeIdentifiers).not.toHaveBeenCalled();
}

beforeEach(() => {
  vi.resetAllMocks();
  stripeConstructor.mockImplementation(() => stripe);
  db.getUserByOpenId.mockResolvedValue(user());
  stripe.prices.retrieve.mockImplementation(async (priceId: string) => {
    const plan = Object.values(SUBSCRIPTION_PLANS).find(item => item.priceId === priceId)!;
    return { id: priceId, active: true, unit_amount: plan.unitAmount, currency: plan.currency,
      recurring: { interval: plan.interval, interval_count: 1 } };
  });
  stripe.customers.retrieve.mockImplementation(async (id: string) => customer(id));
  stripe.customers.list.mockReturnValue(page([]));
  stripe.customers.create.mockResolvedValue(customer());
  stripe.customers.update.mockResolvedValue(customer("cus_mock", { planner_trial_used: "true" }));
  stripe.subscriptions.retrieve.mockResolvedValue(subscription());
  stripe.subscriptions.list.mockReturnValue(page([]));
  stripe.checkout.sessions.list.mockResolvedValue({ data: [] });
  stripe.checkout.sessions.create.mockResolvedValue({ id: "cs_mock_created", url: "https://checkout.example.invalid/new" });
  stripe.checkout.sessions.retrieve.mockResolvedValue(completeSession());
  stripe.billingPortal.sessions.create.mockResolvedValue({ url: "https://billing.example.invalid/portal" });
});

describe("public membership offers and unchanged expedition booking", () => {
  it("advertises exactly $99/month and $250/year with a full 30-day trial, not half-price plans", async () => {
    const result = await caller(false).subscription.plans();
    expect(result.trialDays).toBe(30);
    expect(PLANNER_TRIAL_DAYS).toBe(30);
    expect(result.isTestMode).toBe(STRIPE_TEST_MODE);
    expect(result.plans).toHaveLength(2);
    expect(result.plans).toEqual([
      expect.objectContaining({ key: "monthly", unitAmount: 9_900, currency: "usd", interval: "month",
        priceId: STRIPE_TEST_MODE ? "price_1UCL0gISj1hw03gw6oRq2TyN" : "price_1TcYgPFpYSXZ00y3KPfdsL9U" }),
      expect.objectContaining({ key: "annual", unitAmount: 25_000, currency: "usd", interval: "year",
        priceId: STRIPE_TEST_MODE ? "price_1UCL0gISj1hw03gwNUBHYzt5" : "price_1U2nnpFpYSXZ00y3vgRJAwyV" }),
    ]);
    expect(result.plans.map(plan => plan.unitAmount)).not.toContain(4_950);
    expect(result.plans.map(plan => plan.unitAmount)).not.toContain(12_500);
    expect(stripeConstructor).not.toHaveBeenCalled();
    expect(db.getUserByOpenId).not.toHaveBeenCalled();
  });

  it.each([false, true])("keeps expedition referral booking public, signed in: %s", async signedIn => {
    const client = caller(signedIn);
    expect(await client.booking.partner()).toEqual({ url: EXPEDITIONS_PARTNER_URL });
    expect(await client.subscription.openPlanner()).toEqual({ url: EXPEDITIONS_PARTNER_URL });
    expect(EXPEDITIONS_PARTNER_URL).toBe("https://www.expeditions.com?insider=g285k-vaca-travels--getaways-llc");
    expect(stripeConstructor).not.toHaveBeenCalled();
    expect(db.getUserByOpenId).not.toHaveBeenCalled();
    noBillingWrites();
  });

  it.each([
    ["price_1UCL0gISj1hw03gw6oRq2TyN", "monthly"], ["price_1TcYgPFpYSXZ00y3KPfdsL9U", "monthly"],
    ["price_1UCL0gISj1hw03gwNUBHYzt5", "annual"], ["price_1U2nnpFpYSXZ00y3vgRJAwyV", "annual"],
  ])("recognizes historical standard price %s for membership history", (priceId, key) => {
    expect(getPlanByPriceId(priceId)?.key).toBe(key);
    expect(getPlanByPriceId("price_unknown")).toBeNull();
  });
});

describe("checkout authentication, terms, and validation", () => {
  it("requires sign-in before checkout, confirmation, status, or portal operations", async () => {
    const client = caller(false);
    await expect(client.subscription.createCheckout({ priceId: SUBSCRIPTION_PLANS.monthly.priceId, acceptedTerms: true })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(client.subscription.confirmCheckout({ sessionId: "cs_mock_complete" })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(client.subscription.status()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(client.subscription.createPortal()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    expect(db.getUserByOpenId).not.toHaveBeenCalled();
    expect(stripeConstructor).not.toHaveBeenCalled();
    noBillingWrites();
  });

  it.each([undefined, false, "true", null])("requires literal acceptedTerms=true, rejecting %s before billing", async acceptedTerms => {
    const input = acceptedTerms === undefined ? { priceId: SUBSCRIPTION_PLANS.monthly.priceId }
      : { priceId: SUBSCRIPTION_PLANS.monthly.priceId, acceptedTerms };
    await expect(caller().subscription.createCheckout(input as never)).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(db.getUserByOpenId).not.toHaveBeenCalled();
    expect(stripeConstructor).not.toHaveBeenCalled();
    noBillingWrites();
  });

  it("rejects unknown prices before invoking Stripe or changing persistence", async () => {
    await expect(caller().subscription.createCheckout({ priceId: "price_legacy_half_off", acceptedTerms: true })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(stripeConstructor).not.toHaveBeenCalled();
    noBillingWrites();
  });

  it("rejects attempts to supply another customer's identity or custom trial duration", async () => {
    await expect(caller().subscription.createCheckout({ priceId: SUBSCRIPTION_PLANS.monthly.priceId, acceptedTerms: true,
      userId: 99, customer: "cus_other", trialDays: 60 } as never)).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(stripeConstructor).not.toHaveBeenCalled();
    noBillingWrites();
  });

  it("requires the authenticated database account and a verified email", async () => {
    db.getUserByOpenId.mockResolvedValueOnce(undefined);
    await expect(caller().subscription.createCheckout({ priceId: SUBSCRIPTION_PLANS.monthly.priceId, acceptedTerms: true })).rejects.toMatchObject({ code: "NOT_FOUND" });
    db.getUserByOpenId.mockResolvedValueOnce(user({ email: null }));
    await expect(caller().subscription.createCheckout({ priceId: SUBSCRIPTION_PLANS.monthly.priceId, acceptedTerms: true })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(stripeConstructor).not.toHaveBeenCalled();
    noBillingWrites();
  });

  it.each([
    { active: false }, { unit_amount: 4_950 }, { currency: "eur" },
    { recurring: { interval: "week", interval_count: 1 } },
    { recurring: { interval: "month", interval_count: 2 } }, { recurring: null },
  ])("fails closed when Stripe price does not match the standard plan: %j", async mismatch => {
    stripe.prices.retrieve.mockResolvedValue({ active: true, unit_amount: 9_900, currency: "usd",
      recurring: { interval: "month", interval_count: 1 }, ...mismatch });
    await expect(caller().subscription.createCheckout({ priceId: SUBSCRIPTION_PLANS.monthly.priceId, acceptedTerms: true })).rejects.toMatchObject({ code: "INTERNAL_SERVER_ERROR" });
    expect(stripe.customers.list).not.toHaveBeenCalled();
    noBillingWrites();
  });

  it.each(["http://unsafe.example", "https://user:password@example.test", "not-a-url"])('rejects unsafe checkout origin "%s" before billing', async origin => {
    const ctx = context();
    ctx.req.headers.origin = origin;
    await expect(appRouter.createCaller(ctx).subscription.createCheckout({ priceId: SUBSCRIPTION_PLANS.monthly.priceId, acceptedTerms: true })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(stripeConstructor).not.toHaveBeenCalled();
    noBillingWrites();
  });
});

describe("new eligible subscriptions: both standard renewing plans", () => {
  it.each(Object.values(SUBSCRIPTION_PLANS))("starts $key with 30 trial days, standard renewal ID, collected payment method, and owned metadata", async plan => {
    const result = await caller().subscription.createCheckout({ priceId: plan.priceId, acceptedTerms: true });
    expect(result).toEqual({ url: "https://checkout.example.invalid/new", trialDays: 30 });
    expect(db.getUserByOpenId).toHaveBeenCalledWith(mockUser.openId);
    expect(stripe.prices.retrieve).toHaveBeenCalledWith(plan.priceId);
    expect(stripe.customers.list).toHaveBeenCalledWith({ email: mockUser.email, limit: 100 });
    expect(stripe.customers.create).toHaveBeenCalledWith({ email: mockUser.email, name: mockUser.name,
      metadata: { user_id: "42", planner_customer: "true" } }, { idempotencyKey: expect.stringMatching(/^planner-customer-v2:[a-f0-9]{64}$/) });
    expect(db.updateUserStripeIdentifiers).toHaveBeenCalledWith(42, { stripeCustomerId: "cus_mock" });
    const [params, options] = stripe.checkout.sessions.create.mock.calls[0];
    expect(params).toMatchObject({
      mode: "subscription", customer: "cus_mock", client_reference_id: "42",
      line_items: [{ price: plan.priceId, quantity: 1 }],
      payment_method_collection: "always",
      subscription_data: { trial_period_days: 30, trial_settings: { end_behavior: { missing_payment_method: "cancel" } } },
      success_url: "https://example.test/book-it-yourself?checkout=success&session_id={CHECKOUT_SESSION_ID}",
      cancel_url: "https://example.test/book-it-yourself?checkout=cancelled#membership",
    });
    expect(params.metadata).toEqual({ user_id: "42", customer_email: mockUser.email, customer_name: mockUser.name,
      planner_membership: "true", plan_key: plan.key, intro_trial: "true", terms_accepted: "true", terms_version: "2026-11-05" });
    expect(params.subscription_data.metadata).toEqual(params.metadata);
    expect(params.custom_text.submit.message).toContain(`30 days free, then $${plan.unitAmount / 100}/${plan.interval}`);
    expect(params.custom_text.submit.message).toContain("Automatically renews unless canceled before the trial ends");
    expect(params.custom_text.submit.message).toContain("Travel purchases are separate");
    expect(options).toEqual({ idempotencyKey: "planner-checkout-v2:cus_mock:first:trial" });
    expect(stripe.customers.update).not.toHaveBeenCalled();
  });

  it("uses the fresh account identity, not a stale context identity, and normalizes customer collection email", async () => {
    db.getUserByOpenId.mockResolvedValue(user({ id: 73, email: "  Verified@Example.Invalid  ", name: "Current account" }));
    await caller().subscription.createCheckout({ priceId: SUBSCRIPTION_PLANS.monthly.priceId, acceptedTerms: true });
    expect(stripe.customers.list).toHaveBeenCalledWith({ email: "verified@example.invalid", limit: 100 });
    expect(stripe.customers.create).toHaveBeenCalledWith(expect.objectContaining({ email: "verified@example.invalid",
      metadata: { user_id: "73", planner_customer: "true" } }), expect.any(Object));
    expect(stripe.checkout.sessions.create.mock.calls[0][0]).toMatchObject({ client_reference_id: "73", metadata: { user_id: "73" } });
    expect(db.updateUserStripeIdentifiers).toHaveBeenCalledWith(73, { stripeCustomerId: "cus_mock" });
  });

  it("reuses the linked Stripe customer without creating another billing identity", async () => {
    db.getUserByOpenId.mockResolvedValue(user({ stripeCustomerId: "cus_linked" }));
    await caller().subscription.createCheckout({ priceId: SUBSCRIPTION_PLANS.annual.priceId, acceptedTerms: true });
    expect(stripe.customers.retrieve).toHaveBeenCalledWith("cus_linked");
    expect(stripe.customers.create).not.toHaveBeenCalled();
    expect(db.updateUserStripeIdentifiers).not.toHaveBeenCalled();
    expect(stripe.checkout.sessions.create.mock.calls[0][0].customer).toBe("cus_linked");
  });
});

describe("trial history is account/customer/email-wide, never per plan", () => {
  it.each([
    ["linked customer", "monthly"], ["linked customer", "annual"],
    ["same-email customer", "monthly"], ["same-email customer", "annual"],
  ] as const)("omits repeat trial after canceled history for %s when choosing %s", async (identity, planKey) => {
    const historicalCustomerId = identity === "linked customer" ? "cus_linked" : "cus_email_history";
    if (identity === "linked customer") db.getUserByOpenId.mockResolvedValue(user({ stripeCustomerId: historicalCustomerId }));
    else stripe.customers.list.mockReturnValue(page([customer(historicalCustomerId)]));
    stripe.subscriptions.list.mockImplementation(({ customer: id }: { customer: string }) =>
      page(id === historicalCustomerId ? [subscription("canceled", { items: { data: [{ price: { id: SUBSCRIPTION_PLANS[planKey === "monthly" ? "annual" : "monthly"].priceId } }] } })] : []));
    const result = await caller().subscription.createCheckout({ priceId: SUBSCRIPTION_PLANS[planKey].priceId, acceptedTerms: true });
    expect(result.trialDays).toBe(0);
    expect(stripe.subscriptions.list).toHaveBeenCalledWith({ customer: historicalCustomerId, status: "all", limit: 100 });
    const [params, options] = stripe.checkout.sessions.create.mock.calls[0];
    expect(params.line_items).toEqual([{ price: SUBSCRIPTION_PLANS[planKey].priceId, quantity: 1 }]);
    expect(params.subscription_data).not.toHaveProperty("trial_period_days");
    expect(params.subscription_data).not.toHaveProperty("trial_settings");
    expect(params.metadata.intro_trial).toBe("false");
    expect(params.subscription_data.metadata.intro_trial).toBe("false");
    expect(params.custom_text.submit.message).toContain("Introductory trial already used");
    expect(options.idempotencyKey).toMatch(/:paid$/);
  });

  it.each(["cus_linked", "cus_email_history"])("honors durable trial-use marker on %s even after subscriptions are removed", async id => {
    if (id === "cus_linked") {
      db.getUserByOpenId.mockResolvedValue(user({ stripeCustomerId: id }));
      stripe.customers.retrieve.mockResolvedValue(customer(id, { planner_trial_used: "true" }));
    } else stripe.customers.list.mockReturnValue(page([customer(id, { planner_trial_used: "true" })]));
    expect((await caller().subscription.createCheckout({ priceId: SUBSCRIPTION_PLANS.annual.priceId, acceptedTerms: true })).trialDays).toBe(0);
    expect(stripe.checkout.sessions.create.mock.calls[0][0].subscription_data).not.toHaveProperty("trial_period_days");
  });

  it.each(["active", "trialing"] as const)("refuses a duplicate %s membership from linked and same-email history", async status => {
    for (const linked of [false, true]) {
      if (linked) db.getUserByOpenId.mockResolvedValue(user({ stripeCustomerId: "cus_linked" }));
      else stripe.customers.list.mockReturnValue(page([customer("cus_same_email")]));
      stripe.subscriptions.list.mockReturnValue(page([subscription(status)]));
      await expect(caller().subscription.createCheckout({ priceId: SUBSCRIPTION_PLANS.annual.priceId, acceptedTerms: true })).rejects.toMatchObject({ code: "CONFLICT" });
    }
    noBillingWrites();
  });

  it("checks linked subscription history even if no customer history was returned", async () => {
    db.getUserByOpenId.mockResolvedValue(user({ stripeSubscriptionId: "sub_prior" }));
    stripe.subscriptions.retrieve.mockResolvedValue(subscription("canceled"));
    expect((await caller().subscription.createCheckout({ priceId: SUBSCRIPTION_PLANS.monthly.priceId, acceptedTerms: true })).trialDays).toBe(0);
    expect(stripe.subscriptions.retrieve).toHaveBeenCalledWith("sub_prior");
    expect(stripe.checkout.sessions.create.mock.calls[0][0].subscription_data).not.toHaveProperty("trial_period_days");
  });

  it("refuses a duplicate linked subscription even without a customer record", async () => {
    db.getUserByOpenId.mockResolvedValue(user({ stripeSubscriptionId: "sub_existing" }));
    stripe.subscriptions.retrieve.mockResolvedValue(subscription("trialing"));
    await expect(caller().subscription.createCheckout({ priceId: SUBSCRIPTION_PLANS.monthly.priceId, acceptedTerms: true })).rejects.toMatchObject({ code: "CONFLICT" });
    noBillingWrites();
  });

  it("looks through all customer and subscription pages, not just the first page", async () => {
    stripe.customers.list.mockReturnValue(page([], [customer("cus_later_page")]));
    stripe.subscriptions.list.mockReturnValue(page([], [subscription("canceled")]));
    expect(await trialHistory(stripe as unknown as Stripe, user())).toMatchObject({ eligible: false, hasExistingMembership: false });
    noBillingWrites();
  });

  it("deduplicates a linked customer also returned by the same-email search", async () => {
    stripe.customers.list.mockReturnValue(page([customer("cus_linked")]));
    expect(await trialHistory(stripe as unknown as Stripe, user({ stripeCustomerId: "cus_linked" }))).toMatchObject({ eligible: true, hasExistingMembership: false });
    expect(stripe.subscriptions.list).toHaveBeenCalledTimes(1);
    noBillingWrites();
  });

  it("does not mistake an unrelated Stripe subscription for a planner membership or prior planner trial", async () => {
    stripe.customers.list.mockReturnValue(page([customer("cus_same_email")]));
    stripe.subscriptions.list.mockReturnValue(page([subscription("active", { metadata: {}, items: { data: [{ price: { id: "price_unrelated" } }] } })]));
    expect((await caller().subscription.createCheckout({ priceId: SUBSCRIPTION_PLANS.monthly.priceId, acceptedTerms: true })).trialDays).toBe(30);
  });

  it("fails checkout closed if history cannot be verified, without billing writes", async () => {
    stripe.customers.list.mockImplementation(() => { throw new Error("mock history outage"); });
    await expect(caller().subscription.createCheckout({ priceId: SUBSCRIPTION_PLANS.monthly.priceId, acceptedTerms: true })).rejects.toMatchObject({ code: "INTERNAL_SERVER_ERROR" });
    noBillingWrites();
  });
});

describe("open checkout reuse and plan-independent concurrency idempotency", () => {
  beforeEach(() => { db.getUserByOpenId.mockResolvedValue(user({ stripeCustomerId: "cus_mock" })); });

  it.each([true, false])("reuses an owned open checkout without issuing a second subscription, introductory: %s", async intro => {
    stripe.checkout.sessions.list.mockResolvedValue({ data: [openSession({ metadata: { planner_membership: "true", plan_key: "monthly", intro_trial: String(intro) } })] });
    expect(await caller().subscription.createCheckout({ priceId: SUBSCRIPTION_PLANS.monthly.priceId, acceptedTerms: true })).toEqual({
      url: "https://checkout.example.invalid/existing", trialDays: intro ? 30 : 0,
    });
    expect(stripe.checkout.sessions.list).toHaveBeenCalledWith({ customer: "cus_mock", limit: 100 });
    noBillingWrites();
  });

  it.each([
    { client_reference_id: "99" }, { client_reference_id: null },
    { metadata: { planner_membership: "true", plan_key: "annual", intro_trial: "true" } },
  ])("rejects another owner's or other plan's open checkout: %j", async overrides => {
    stripe.checkout.sessions.list.mockResolvedValue({ data: [openSession(overrides)] });
    await expect(caller().subscription.createCheckout({ priceId: SUBSCRIPTION_PLANS.monthly.priceId, acceptedTerms: true })).rejects.toMatchObject({ code: "CONFLICT" });
    noBillingWrites();
  });

  it("does not return a missing open-checkout URL or create another checkout", async () => {
    stripe.checkout.sessions.list.mockResolvedValue({ data: [openSession({ url: null })] });
    await expect(caller().subscription.createCheckout({ priceId: SUBSCRIPTION_PLANS.monthly.priceId, acceptedTerms: true })).rejects.toMatchObject({ code: "INTERNAL_SERVER_ERROR" });
    noBillingWrites();
  });

  it("ignores unrelated and expired checkout sessions and advances the idempotency generation", async () => {
    stripe.checkout.sessions.list.mockResolvedValue({ data: [openSession({ id: "cs_previous", status: "expired" }),
      openSession({ id: "cs_payment", mode: "payment" }), openSession({ metadata: {} })] });
    await caller().subscription.createCheckout({ priceId: SUBSCRIPTION_PLANS.monthly.priceId, acceptedTerms: true });
    expect(stripe.checkout.sessions.create.mock.calls[0][1]).toEqual({ idempotencyKey: "planner-checkout-v2:cus_mock:cs_previous:trial" });
  });

  it("uses the same checkout key for simultaneous monthly and annual trial attempts", async () => {
    await Promise.all(Object.values(SUBSCRIPTION_PLANS).map(plan =>
      caller().subscription.createCheckout({ priceId: plan.priceId, acceptedTerms: true })));
    expect(stripe.checkout.sessions.create).toHaveBeenCalledTimes(2);
    const calls = stripe.checkout.sessions.create.mock.calls;
    expect(calls[0][0].line_items[0].price).not.toBe(calls[1][0].line_items[0].price);
    expect(calls[0][1].idempotencyKey).toBe(calls[1][1].idempotencyKey);
    expect(calls[0][1].idempotencyKey).toBe("planner-checkout-v2:cus_mock:first:trial");
    expect(stripe.customers.create).not.toHaveBeenCalled();
  });

  it("uses the same checkout key for simultaneous non-trial monthly and annual attempts", async () => {
    stripe.customers.retrieve.mockResolvedValue(customer("cus_mock", { planner_trial_used: "true" }));
    await Promise.all(Object.values(SUBSCRIPTION_PLANS).map(plan =>
      caller().subscription.createCheckout({ priceId: plan.priceId, acceptedTerms: true })));
    expect(stripe.checkout.sessions.create.mock.calls.map(call => call[1].idempotencyKey)).toEqual([
      "planner-checkout-v2:cus_mock:first:paid", "planner-checkout-v2:cus_mock:first:paid",
    ]);
    for (const [params] of stripe.checkout.sessions.create.mock.calls) expect(params.subscription_data).not.toHaveProperty("trial_period_days");
  });

  it("uses a stable normalized-email customer key independent of plan and concurrent local account", async () => {
    await Promise.all([
      plannerCheckout(user({ email: " SAME@Example.Invalid " }), SUBSCRIPTION_PLANS.monthly.priceId, "https://example.test"),
      plannerCheckout(user({ id: 99, email: "same@example.invalid" }), SUBSCRIPTION_PLANS.annual.priceId, "https://example.test"),
    ]);
    expect(stripe.customers.create).toHaveBeenCalledTimes(2);
    const [first, second] = stripe.customers.create.mock.calls;
    expect(first[0].metadata.user_id).not.toBe(second[0].metadata.user_id);
    expect(first[0].email).toBe(second[0].email);
    expect(first[1].idempotencyKey).toBe(second[1].idempotencyKey);
    expect(stripe.checkout.sessions.create.mock.calls[0][1].idempotencyKey).toBe(stripe.checkout.sessions.create.mock.calls[1][1].idempotencyKey);
  });
});

describe("membership access and fail-closed status", () => {
  it.each(["active", "trialing"] as const)("grants planner editing only for an %s planner subscription", async status => {
    const member = subscription(status);
    expect(membershipHasAccess(member)).toBe(true);
    stripe.subscriptions.retrieve.mockResolvedValue(member);
    db.getUserByOpenId.mockResolvedValue(user({ stripeSubscriptionId: "sub_mock", stripeCustomerId: "cus_mock" }));
    expect(await caller().subscription.status()).toMatchObject({ hasAccess: true, status, planKey: "monthly", trialEligible: false,
      cancelAtPeriodEnd: false, trialEnd: member.trial_end! * 1000 });
    await expect(requireMembership(user({ stripeSubscriptionId: "sub_mock" }))).resolves.toBeUndefined();
    noBillingWrites();
  });

  it.each(["canceled", "past_due", "unpaid", "incomplete", "incomplete_expired", "paused"] as const)("never grants editing access for %s", async status => {
    const member = subscription(status, { trial_end: null });
    expect(membershipHasAccess(member)).toBe(false);
    stripe.subscriptions.retrieve.mockResolvedValue(member);
    db.getUserByOpenId.mockResolvedValue(user({ stripeSubscriptionId: "sub_mock" }));
    expect(await caller().subscription.status()).toMatchObject({ hasAccess: false, status, trialEligible: false, trialEnd: null });
    await expect(requireMembership(user({ stripeSubscriptionId: "sub_mock" }))).rejects.toMatchObject({ code: "FORBIDDEN" });
    noBillingWrites();
  });

  it("does not grant access to an active unrelated subscription", async () => {
    const unrelated = subscription("active", { metadata: {}, items: { data: [{ price: { id: "price_other_business" } }] } });
    expect(membershipHasAccess(unrelated)).toBe(false);
    stripe.subscriptions.retrieve.mockResolvedValue(unrelated);
    expect(await memberStatus(user({ stripeSubscriptionId: "sub_other" }))).toMatchObject({ hasAccess: false, planKey: null });
    noBillingWrites();
  });

  it("grants historical standard-price membership without needing new metadata", () => {
    expect(membershipHasAccess(subscription("active", { metadata: {}, items: { data: [{ price: { id: "price_1TcYgPFpYSXZ00y3KPfdsL9U" } }] } }))).toBe(true);
  });

  it("allows admin access without billing lookups and denies an ordinary account without membership", async () => {
    expect(await memberStatus(user({ role: "admin" }))).toMatchObject({ hasAccess: true, status: "admin" });
    await expect(requireMembership(user({ role: "admin" }))).resolves.toBeUndefined();
    expect(await memberStatus(user())).toMatchObject({ hasAccess: false, status: "none" });
    await expect(requireMembership(user())).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(stripeConstructor).not.toHaveBeenCalled();
    noBillingWrites();
  });

  it("returns unavailable with access and trial eligibility false if subscription lookup fails", async () => {
    db.getUserByOpenId.mockResolvedValue(user({ stripeSubscriptionId: "sub_mock" }));
    stripe.subscriptions.retrieve.mockRejectedValue(new Error("mock Stripe outage"));
    expect(await caller().subscription.status()).toEqual({ hasAccess: false, status: "unavailable", planKey: null,
      cancelAtPeriodEnd: false, trialEnd: null, trialEligible: false });
    await expect(requireMembership(user({ stripeSubscriptionId: "sub_mock" }))).rejects.toThrow("mock Stripe outage");
    noBillingWrites();
  });

  it("does not retain successful access if the subsequent trial-history lookup fails", async () => {
    db.getUserByOpenId.mockResolvedValue(user({ stripeSubscriptionId: "sub_mock" }));
    stripe.subscriptions.retrieve.mockResolvedValue(subscription("active"));
    stripe.customers.list.mockImplementation(() => { throw new Error("mock history outage"); });
    expect(await caller().subscription.status()).toEqual({ hasAccess: false, status: "unavailable", planKey: null,
      cancelAtPeriodEnd: false, trialEnd: null, trialEligible: false });
    noBillingWrites();
  });
});

describe("checkout confirmation ownership and mock trial-use persistence", () => {
  it.each([
    { client_reference_id: "99" }, { client_reference_id: null }, { mode: "payment" },
  ])("rejects a session not owned by the authenticated account: %j", async overrides => {
    stripe.checkout.sessions.retrieve.mockResolvedValue(completeSession(overrides));
    await expect(caller().subscription.confirmCheckout({ sessionId: "cs_mock_complete" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(stripe.subscriptions.retrieve).not.toHaveBeenCalled();
    noBillingWrites();
  });

  it("rejects mismatched existing billing-customer ownership before any persistence", async () => {
    db.getUserByOpenId.mockResolvedValue(user({ stripeCustomerId: "cus_owned" }));
    stripe.checkout.sessions.retrieve.mockResolvedValue(completeSession({ customer: "cus_other" }));
    await expect(caller().subscription.confirmCheckout({ sessionId: "cs_mock_complete" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(stripe.subscriptions.retrieve).not.toHaveBeenCalled();
    noBillingWrites();
  });

  it.each(["active", "trialing", "past_due", "incomplete"] as const)("does not overwrite a different existing %s subscription during confirmation", async status => {
    db.getUserByOpenId.mockResolvedValue(user({ stripeCustomerId: "cus_mock", stripeSubscriptionId: "sub_already_owned" }));
    stripe.subscriptions.retrieve.mockImplementation(async (id: string) => subscription(id === "sub_already_owned" ? status : "trialing", { id }));
    await expect(caller().subscription.confirmCheckout({ sessionId: "cs_mock_complete" })).rejects.toMatchObject({ code: "CONFLICT" });
    expect(stripe.subscriptions.retrieve).toHaveBeenCalledTimes(1);
    expect(stripe.subscriptions.retrieve).toHaveBeenCalledWith("sub_already_owned");
    noBillingWrites();
  });

  it.each(["canceled", "incomplete_expired"] as const)("allows an owned completed checkout to replace a previous %s subscription", async status => {
    db.getUserByOpenId.mockResolvedValue(user({ stripeCustomerId: "cus_mock", stripeSubscriptionId: "sub_old" }));
    stripe.subscriptions.retrieve.mockImplementation(async (id: string) => subscription(id === "sub_old" ? status : "trialing", { id }));
    expect(await caller().subscription.confirmCheckout({ sessionId: "cs_mock_complete" })).toEqual({ confirmed: true });
    expect(stripe.subscriptions.retrieve).toHaveBeenNthCalledWith(1, "sub_old");
    expect(stripe.subscriptions.retrieve).toHaveBeenNthCalledWith(2, "sub_mock");
    expect(db.updateUserStripeIdentifiers).toHaveBeenCalledWith(42, { stripeCustomerId: "cus_mock", stripeSubscriptionId: "sub_mock" });
    expect(stripe.customers.update).toHaveBeenCalledWith("cus_mock", { metadata: { planner_trial_used: "true" } });
  });

  it("permits confirmation of the same subscription already linked to this account without rejecting it as a duplicate", async () => {
    db.getUserByOpenId.mockResolvedValue(user({ stripeCustomerId: "cus_mock", stripeSubscriptionId: "sub_mock" }));
    expect(await caller().subscription.confirmCheckout({ sessionId: "cs_mock_complete" })).toEqual({ confirmed: true });
    expect(stripe.subscriptions.retrieve).toHaveBeenCalledTimes(1);
    expect(db.updateUserStripeIdentifiers).toHaveBeenCalledWith(42, { stripeCustomerId: "cus_mock", stripeSubscriptionId: "sub_mock" });
  });

  it("fails confirmation closed without persistence when existing-subscription ownership cannot be verified", async () => {
    db.getUserByOpenId.mockResolvedValue(user({ stripeCustomerId: "cus_mock", stripeSubscriptionId: "sub_existing" }));
    stripe.subscriptions.retrieve.mockRejectedValue(new Error("mock existing-subscription outage"));
    await expect(caller().subscription.confirmCheckout({ sessionId: "cs_mock_complete" })).rejects.toMatchObject({ code: "INTERNAL_SERVER_ERROR" });
    noBillingWrites();
  });

  it.each([{ status: "open" }, { status: "expired" }, { customer: null }, { subscription: null }])("rejects incomplete checkout %j without persistence or trial marker", async overrides => {
    stripe.checkout.sessions.retrieve.mockResolvedValue(completeSession(overrides));
    await expect(caller().subscription.confirmCheckout({ sessionId: "cs_mock_complete" })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    noBillingWrites();
  });

  it("rejects non-planner subscriptions even with an owned completed checkout", async () => {
    stripe.subscriptions.retrieve.mockResolvedValue(subscription("active", { metadata: {}, items: { data: [{ price: { id: "price_unrelated" } }] } }));
    await expect(caller().subscription.confirmCheckout({ sessionId: "cs_mock_complete" })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    noBillingWrites();
  });

  it.each([false, true])("persists a completed owned trial and durable Stripe customer trial marker (expanded IDs: %s, mocks only)", async expanded => {
    stripe.checkout.sessions.retrieve.mockResolvedValue(completeSession(expanded ? { customer: { id: "cus_mock" }, subscription: { id: "sub_mock" } } : {}));
    expect(await caller().subscription.confirmCheckout({ sessionId: "cs_mock_complete" })).toEqual({ confirmed: true });
    expect(stripe.checkout.sessions.retrieve).toHaveBeenCalledWith("cs_mock_complete");
    expect(stripe.subscriptions.retrieve).toHaveBeenCalledWith("sub_mock");
    expect(db.updateUserStripeIdentifiers).toHaveBeenCalledTimes(1);
    expect(db.updateUserStripeIdentifiers).toHaveBeenCalledWith(42, { stripeCustomerId: "cus_mock", stripeSubscriptionId: "sub_mock" });
    expect(stripe.customers.update).toHaveBeenCalledTimes(1);
    expect(stripe.customers.update).toHaveBeenCalledWith("cus_mock", { metadata: { planner_trial_used: "true" } });
    expect(stripe.customers.create).not.toHaveBeenCalled();
    expect(stripe.checkout.sessions.create).not.toHaveBeenCalled();
    expect(stripe.billingPortal.sessions.create).not.toHaveBeenCalled();
  });

  it("does not mark a standard non-trial checkout as a newly used introductory trial", async () => {
    stripe.checkout.sessions.retrieve.mockResolvedValue(completeSession({ metadata: { planner_membership: "true", intro_trial: "false" } }));
    expect(await caller().subscription.confirmCheckout({ sessionId: "cs_mock_complete" })).toEqual({ confirmed: true });
    expect(db.updateUserStripeIdentifiers).toHaveBeenCalledWith(42, { stripeCustomerId: "cus_mock", stripeSubscriptionId: "sub_mock" });
    expect(stripe.customers.update).not.toHaveBeenCalled();
  });

  it("does not persist or mark a trial if Stripe subscription verification fails", async () => {
    stripe.subscriptions.retrieve.mockRejectedValue(new Error("mock lookup failed"));
    await expect(caller().subscription.confirmCheckout({ sessionId: "cs_mock_complete" })).rejects.toMatchObject({ code: "INTERNAL_SERVER_ERROR" });
    noBillingWrites();
  });

  it("rejects malformed session IDs before contacting Stripe", async () => {
    await expect(caller().subscription.confirmCheckout({ sessionId: "not_a_session" })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(stripeConstructor).not.toHaveBeenCalled();
    noBillingWrites();
  });
});

describe("historical billing portal", () => {
  it("uses only the authenticated account's linked customer and correct membership return path", async () => {
    db.getUserByOpenId.mockResolvedValue(user({ stripeCustomerId: "cus_owned" }));
    expect(await caller().subscription.createPortal()).toEqual({ url: "https://billing.example.invalid/portal" });
    expect(stripe.billingPortal.sessions.create).toHaveBeenCalledWith({ customer: "cus_owned", return_url: "https://example.test/book-it-yourself#membership" });
    expect(db.updateUserStripeIdentifiers).not.toHaveBeenCalled();
    expect(stripe.checkout.sessions.create).not.toHaveBeenCalled();
  });

  it("rejects accounts without a linked billing profile before contacting Stripe", async () => {
    await expect(caller().subscription.createPortal()).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(stripeConstructor).not.toHaveBeenCalled();
    noBillingWrites();
  });
});
