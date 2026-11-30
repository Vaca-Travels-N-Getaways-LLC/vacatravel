import { beforeEach, describe, expect, it, vi } from "vitest";
import { newsletterSignups } from "../drizzle/newsletterSchema";
import { NEWSLETTER_CONSENT_TEXT, NEWSLETTER_CONSENT_VERSION } from "../shared/newsletter";

const mock = vi.hoisted(() => ({
  getDb: vi.fn(), insert: vi.fn(), values: vi.fn(), duplicate: vi.fn(),
  select: vi.fn(), from: vi.fn(), where: vi.fn(), orderBy: vi.fn(), limit: vi.fn(),
  delete: vi.fn(), deleteWhere: vi.fn(),
}));
vi.mock("./db", () => ({ getDb: mock.getDb }));
import { listNewsletterSignups, removeNewsletterSignup, saveNewsletterSignup } from "./newsletterDb";

beforeEach(() => {
  vi.resetAllMocks();
  mock.getDb.mockResolvedValue({ insert: mock.insert, select: mock.select, delete: mock.delete });
  mock.insert.mockReturnValue({ values: mock.values });
  mock.values.mockReturnValue({ onDuplicateKeyUpdate: mock.duplicate });
  mock.duplicate.mockResolvedValue(undefined);
  mock.select.mockReturnValue({ from: mock.from });
  mock.from.mockReturnValue({ where: mock.where });
  mock.where.mockReturnValue({ orderBy: mock.orderBy });
  mock.orderBy.mockReturnValue({ limit: mock.limit });
  mock.limit.mockResolvedValue([]);
  mock.delete.mockReturnValue({ where: mock.deleteWhere });
  mock.deleteWhere.mockResolvedValue(undefined);
});

describe("isolated newsletter persistence", () => {
  it("stores only the email and server-assigned consent metadata in the new table", async () => {
    const now = Date.now();
    await saveNewsletterSignup("visitor@example.com");
    expect(mock.insert).toHaveBeenCalledWith(newsletterSignups);
    const saved = mock.values.mock.calls[0][0];
    expect(saved).toEqual({ email: "visitor@example.com", consentedAt: expect.any(Number), consentVersion: NEWSLETTER_CONSENT_VERSION, consentText: NEWSLETTER_CONSENT_TEXT, source: "homepage-newsletter-popup" });
    expect(saved.consentedAt).toBeGreaterThanOrEqual(now);
    expect(saved.consentedAt).toBeLessThanOrEqual(Date.now());
    expect(mock.duplicate).toHaveBeenCalledTimes(1);
    expect(Object.keys(mock.duplicate.mock.calls[0][0].set)).toEqual(["email"]);
  });
  it("returns cursor pagination without dropping or duplicating the boundary record", async () => {
    mock.limit.mockResolvedValue([{ id: 10 }, { id: 9 }, { id: 8 }]);
    expect(await listNewsletterSignups(2)).toEqual({ items: [{ id: 10 }, { id: 9 }], nextCursor: 9 });
    expect(mock.limit).toHaveBeenCalledWith(3);
    expect(mock.where).toHaveBeenCalledWith(undefined);
    mock.limit.mockResolvedValue([{ id: 8 }]);
    expect(await listNewsletterSignups(2, 9)).toEqual({ items: [{ id: 8 }], nextCursor: null });
    expect(mock.where.mock.calls[1][0]).toBeDefined();
  });
  it("deletes only from the isolated newsletter table with an ID condition", async () => {
    await removeNewsletterSignup(7);
    expect(mock.delete).toHaveBeenCalledWith(newsletterSignups);
    expect(mock.deleteWhere.mock.calls[0][0]).toBeDefined();
  });
  it("never reports persistence success when a database is unavailable", async () => {
    mock.getDb.mockResolvedValue(null);
    await expect(saveNewsletterSignup("visitor@example.com")).rejects.toThrow("unavailable");
    await expect(listNewsletterSignups(50)).rejects.toThrow("unavailable");
    await expect(removeNewsletterSignup(7)).rejects.toThrow("unavailable");
  });
});
