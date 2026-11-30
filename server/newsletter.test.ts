import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./_core/context";

const store = vi.hoisted(() => ({
  saveNewsletterSignup: vi.fn(), listNewsletterSignups: vi.fn(), removeNewsletterSignup: vi.fn(),
}));
vi.mock("./newsletterDb", () => store);
import { createNewsletterRateLimiter, newsletterRouter, newsletterSignupInput } from "./routers/newsletter";

let clientNumber = 0;
function context(role?: "user" | "admin"): TrpcContext {
  clientNumber++;
  return {
    user: role ? { id: 1, openId: "mock-owner", name: "Mock", email: "owner@example.invalid", role, loginMethod: "mock", createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date(), stripeCustomerId: null, stripeSubscriptionId: null } : null,
    req: { ip: `test-client-${clientNumber}`, socket: {} } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}
const valid = { email: "newsletter@example.com", consent: true as const, website: "" };
beforeEach(() => {
  vi.resetAllMocks();
  store.saveNewsletterSignup.mockResolvedValue(undefined);
  store.listNewsletterSignups.mockResolvedValue({ items: [], nextCursor: null });
  store.removeNewsletterSignup.mockResolvedValue(undefined);
});

describe("private newsletter signup", () => {
  it("accepts visitors without sign-in and normalizes the email", async () => {
    const caller = newsletterRouter.createCaller(context());
    expect(await caller.subscribe({ ...valid, email: "  NEWSLETTER@Example.Com  " })).toEqual({ success: true });
    expect(store.saveNewsletterSignup).toHaveBeenCalledWith("newsletter@example.com");
    expect(store.listNewsletterSignups).not.toHaveBeenCalled();
  });
  it.each([false, undefined, "true", 1])("requires explicit boolean consent, rejects %s", async consent => {
    const caller = newsletterRouter.createCaller(context());
    await expect(caller.subscribe({ ...valid, consent } as never)).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(store.saveNewsletterSignup).not.toHaveBeenCalled();
  });
  it.each(["", "not-an-email", "a@", "x".repeat(255) + "@example.com", "=DANGEROUS()"])("rejects invalid email %s", email => {
    expect(newsletterSignupInput.safeParse({ ...valid, email }).success).toBe(false);
  });
  it("never stores client-supplied consent timestamps or roles", () => {
    expect(newsletterSignupInput.parse({ ...valid, consentedAt: 0, source: "spoofed", role: "admin" })).toEqual(valid);
  });
  it("silently ignores honeypot submissions without writing any records", async () => {
    expect(await newsletterRouter.createCaller(context()).subscribe({ ...valid, website: "https://spam.invalid" })).toEqual({ success: true });
    expect(store.saveNewsletterSignup).not.toHaveBeenCalled();
  });
  it("does not reveal whether an address was already on the list", async () => {
    const caller = newsletterRouter.createCaller(context());
    expect(await caller.subscribe(valid)).toEqual({ success: true });
    expect(await caller.subscribe(valid)).toEqual({ success: true });
  });
  it("fails visibly, not falsely successfully, when persistence fails", async () => {
    store.saveNewsletterSignup.mockRejectedValue(new Error("sensitive database details"));
    const operation = newsletterRouter.createCaller(context()).subscribe(valid);
    await expect(operation).rejects.toMatchObject({ code: "INTERNAL_SERVER_ERROR", message: "We couldn't save your request. Please try again shortly." });
  });
  it.each([undefined, "user" as const])("denies private lists and deletion to %s", async role => {
    const caller = newsletterRouter.createCaller(context(role));
    await expect(caller.list({ limit: 50 })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(caller.remove({ id: 1 })).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(store.listNewsletterSignups).not.toHaveBeenCalled();
    expect(store.removeNewsletterSignup).not.toHaveBeenCalled();
  });
  it("allows administrators to page through private sign-ups", async () => {
    const caller = newsletterRouter.createCaller(context("admin"));
    expect(await caller.list({ limit: 25, cursor: 99 })).toEqual({ items: [], nextCursor: null });
    expect(store.listNewsletterSignups).toHaveBeenCalledWith(25, 99);
  });
  it("allows administrator-initiated withdrawal removal", async () => {
    expect(await newsletterRouter.createCaller(context("admin")).remove({ id: 4 })).toEqual({ success: true });
    expect(store.removeNewsletterSignup).toHaveBeenCalledWith(4);
  });
  it.each([0, 101, -1, 1.5])("limits private list sizes (%s)", async limit => {
    await expect(newsletterRouter.createCaller(context("admin")).list({ limit })).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });
  it("rate-limits excessive attempts and resets at the window boundary", () => {
    const allow = createNewsletterRateLimiter();
    for (let i = 0; i < 30; i++) allow("client-a", 1000);
    expect(() => allow("client-a", 1001)).toThrow("Please wait a minute");
    expect(() => allow("client-b", 1001)).not.toThrow();
    expect(() => allow("client-a", 61_000)).not.toThrow();
  });
});
