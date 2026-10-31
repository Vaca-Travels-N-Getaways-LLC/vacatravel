import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./_core/context";

const db = vi.hoisted(() => ({
  getUserByOpenId: vi.fn(), updateUserStripeIdentifiers: vi.fn(),
  listSavedTrips: vi.fn(), listPlanningNotes: vi.fn(),
  createSavedTrip: vi.fn(), updateSavedTrip: vi.fn(), deleteSavedTrip: vi.fn(),
  createPlanningNote: vi.fn(), updatePlanningNote: vi.fn(), deletePlanningNote: vi.fn(),
}));
vi.mock("./db", () => db);
import { appRouter } from "./routers";
import { noteInputSchema, tripInputSchema } from "./routers/planner";

const mockUser = {
  id: 42, openId: "mock-traveler", email: "test@example.invalid", name: "Mock traveler",
  loginMethod: "manus", role: "user" as const, stripeCustomerId: null, stripeSubscriptionId: null,
  createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date(),
};
function context(signedIn = false): TrpcContext {
  return {
    user: signedIn ? mockUser : null,
    req: { protocol: "https", headers: { host: "example.test" } } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}
const trip = { title: "Alaska expedition", destination: "Southeast Alaska", status: "researching" as const };

beforeEach(() => {
  vi.clearAllMocks();
  db.getUserByOpenId.mockResolvedValue(mockUser);
  db.listSavedTrips.mockResolvedValue([{ id: 3, userId: 42, ...trip }]);
  db.listPlanningNotes.mockResolvedValue([{ id: 4, userId: 42, content: "Saved private idea" }]);
});

describe("personal planner without paid access", () => {
  it("requires authentication for all private reads and writes", async () => {
    const caller = appRouter.createCaller(context());
    const attempts = [
      caller.planner.overview(), caller.planner.createTrip(trip),
      caller.planner.updateTrip({ id: 3, ...trip }), caller.planner.deleteTrip({ id: 3 }),
      caller.planner.createNote({ content: "Idea" }), caller.planner.updateNote({ id: 4, content: "Idea" }),
      caller.planner.deleteNote({ id: 4 }),
    ];
    await Promise.all(attempts.map(attempt => expect(attempt).rejects.toMatchObject({ code: "UNAUTHORIZED" })));
    expect(db.getUserByOpenId).not.toHaveBeenCalled();
  });

  it("returns existing private data to a signed-in non-subscriber", async () => {
    const data = await appRouter.createCaller(context(true)).planner.overview();
    expect(data.trips[0]).toMatchObject({ id: 3, userId: 42 });
    expect(data.notes[0]).toMatchObject({ id: 4, userId: 42 });
    expect(db.listSavedTrips).toHaveBeenCalledWith(42);
    expect(db.listPlanningNotes).toHaveBeenCalledWith(42);
    expect(db.updateUserStripeIdentifiers).not.toHaveBeenCalled();
  });

  it("scopes all mock create/update/delete operations to the signed-in user", async () => {
    const caller = appRouter.createCaller(context(true));
    await caller.planner.createTrip(trip);
    await caller.planner.updateTrip({ id: 3, ...trip });
    await caller.planner.deleteTrip({ id: 3 });
    await caller.planner.createNote({ content: "Idea" });
    await caller.planner.updateNote({ id: 4, content: "Updated idea" });
    await caller.planner.deleteNote({ id: 4 });
    expect(db.createSavedTrip).toHaveBeenCalledWith(expect.objectContaining({ userId: 42 }));
    expect(db.updateSavedTrip).toHaveBeenCalledWith(42, 3, expect.any(Object));
    expect(db.deleteSavedTrip).toHaveBeenCalledWith(42, 3);
    expect(db.createPlanningNote).toHaveBeenCalledWith({ userId: 42, content: "Idea" });
    expect(db.updatePlanningNote).toHaveBeenCalledWith(42, 4, "Updated idea");
    expect(db.deletePlanningNote).toHaveBeenCalledWith(42, 4);
    expect(db.updateUserStripeIdentifiers).not.toHaveBeenCalled();
  });

  it("does not expose records for a missing user account", async () => {
    db.getUserByOpenId.mockResolvedValue(undefined);
    await expect(appRouter.createCaller(context(true)).planner.overview()).rejects.toMatchObject({ code: "NOT_FOUND" });
    expect(db.listSavedTrips).not.toHaveBeenCalled();
    expect(db.listPlanningNotes).not.toHaveBeenCalled();
  });

  it("accepts a valid trip and normalizes whitespace", () => {
    expect(tripInputSchema.parse({ ...trip, title: "  Alaska expedition  ", notes: "  Compare cabins  " }))
      .toMatchObject({ title: "Alaska expedition", notes: "Compare cabins" });
  });

  it("rejects malformed dates, empty titles and empty notes", () => {
    expect(() => tripInputSchema.parse({ ...trip, title: "", startDate: "June" })).toThrow();
    expect(() => noteInputSchema.parse({ content: "   " })).toThrow();
  });
});
