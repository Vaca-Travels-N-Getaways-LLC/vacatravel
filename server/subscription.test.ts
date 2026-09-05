import { describe, expect, it } from "vitest";
import type { TrpcContext } from "./_core/context";
import { appRouter } from "./routers";

function anonymousContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: { host: "example.test" } } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("subscription", () => {
  it("publishes only the two approved recurring planner prices", async () => {
    const caller = appRouter.createCaller(anonymousContext());
    const plans = await caller.subscription.plans();

    expect(plans).toEqual([
      expect.objectContaining({
        key: "monthly",
        priceId: expect.stringMatching(/^price_/),
        unitAmount: 9_900,
        interval: "month",
      }),
      expect.objectContaining({
        key: "annual",
        priceId: expect.stringMatching(/^price_/),
        unitAmount: 25_000,
        interval: "year",
      }),
    ]);
  });

  it("requires authentication before checking access or opening the planner", async () => {
    const caller = appRouter.createCaller(anonymousContext());

    await expect(caller.subscription.status()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(caller.subscription.openPlanner()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });
});
