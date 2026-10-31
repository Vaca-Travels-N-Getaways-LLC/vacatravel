import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./_core/context";
import { EXPEDITIONS_PARTNER_URL } from "../shared/booking";

const stripeConstructor = vi.hoisted(() => vi.fn(() => {
  throw new Error("Stripe must not be called for public booking or retired checkout");
}));
vi.mock("stripe", () => ({ default: stripeConstructor }));
import { appRouter } from "./routers";

function context(signedIn = false): TrpcContext {
  return {
    user: signedIn ? {
      id: 42, openId: "mock-traveler", name: "Mock traveler", email: "test@example.invalid",
      loginMethod: "manus", role: "user", stripeCustomerId: null, stripeSubscriptionId: null,
      createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date(),
    } : null,
    req: { protocol: "https", headers: { host: "example.test" } } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

beforeEach(() => { stripeConstructor.mockClear(); });

describe("Book It Yourself without subscriptions", () => {
  it("returns no recurring subscription offers", async () => {
    expect(await appRouter.createCaller(context()).subscription.plans()).toEqual([]);
    expect(stripeConstructor).not.toHaveBeenCalled();
  });

  it("allows anonymous booking with the unchanged Expeditions referral", async () => {
    const caller = appRouter.createCaller(context());
    expect(await caller.booking.partner()).toEqual({ url: EXPEDITIONS_PARTNER_URL });
    expect(await caller.subscription.openPlanner()).toEqual({ url: EXPEDITIONS_PARTNER_URL });
    expect(EXPEDITIONS_PARTNER_URL).toBe("https://www.expeditions.com?insider=g285k-vaca-travels--getaways-llc");
    expect(stripeConstructor).not.toHaveBeenCalled();
  });

  it("allows signed-in travelers without a subscription to book", async () => {
    const caller = appRouter.createCaller(context(true));
    expect(await caller.subscription.openPlanner()).toEqual({ url: EXPEDITIONS_PARTNER_URL });
    expect(stripeConstructor).not.toHaveBeenCalled();
  });

  it("refuses stale paid checkout attempts before any Stripe operation", async () => {
    const caller = appRouter.createCaller(context(true));
    await expect(caller.subscription.createCheckout({ priceId: "price_legacy" })).rejects.toMatchObject({ code: "METHOD_NOT_SUPPORTED" });
    expect(stripeConstructor).not.toHaveBeenCalled();
  });

  it("retains sign-in protection for historical billing management", async () => {
    const caller = appRouter.createCaller(context());
    await expect(caller.subscription.createPortal()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(caller.subscription.status()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    expect(stripeConstructor).not.toHaveBeenCalled();
  });
});
