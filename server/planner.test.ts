import { beforeEach, describe, expect, it, vi } from "vitest";
import { TRPCError } from "@trpc/server";
import type { TrpcContext } from "./_core/context";

const db = vi.hoisted(() => ({
  getUserByOpenId: vi.fn(), updateUserStripeIdentifiers: vi.fn(),
  listSavedTrips: vi.fn(), listPlanningNotes: vi.fn(),
  createSavedTrip: vi.fn(), updateSavedTrip: vi.fn(), deleteSavedTrip: vi.fn(),
  createPlanningNote: vi.fn(), updatePlanningNote: vi.fn(), deletePlanningNote: vi.fn(),
}));
const requireMembership = vi.hoisted(() => vi.fn());
const stripeConstructor = vi.hoisted(() => vi.fn(() => {
  throw new Error("Planner tests must never call real Stripe");
}));
vi.mock("./db", () => db);
vi.mock("./membership", () => ({ requireMembership }));
vi.mock("stripe", () => ({ default: stripeConstructor }));
import { plannerRouter, noteInputSchema, tripInputSchema } from "./routers/planner";

const mockUser = {
  id: 42, openId: "mock-traveler", email: "test@example.invalid", name: "Mock traveler",
  loginMethod: "manus", role: "user" as const, stripeCustomerId: null, stripeSubscriptionId: null,
  createdAt: new Date("2026-11-05"), updatedAt: new Date("2026-11-05"), lastSignedIn: new Date("2026-11-05"),
};
function context(signedIn = true): TrpcContext {
  return {
    user: signedIn ? mockUser : null,
    req: { protocol: "https", headers: { host: "example.test" } } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}
function caller(signedIn = true) { return plannerRouter.createCaller(context(signedIn)); }
const trip = { title: "Alaska expedition", destination: "Southeast Alaska", status: "researching" as const };
const writes = [db.createSavedTrip, db.updateSavedTrip, db.deleteSavedTrip,
  db.createPlanningNote, db.updatePlanningNote, db.deletePlanningNote, db.updateUserStripeIdentifiers];
function noWrites() { for (const write of writes) expect(write).not.toHaveBeenCalled(); }

beforeEach(() => {
  vi.resetAllMocks();
  db.getUserByOpenId.mockResolvedValue(mockUser);
  db.listSavedTrips.mockResolvedValue([{ id: 3, userId: 42, ...trip }]);
  db.listPlanningNotes.mockResolvedValue([{ id: 4, userId: 42, content: "Saved private idea" }]);
  requireMembership.mockResolvedValue(undefined);
  stripeConstructor.mockImplementation(() => { throw new Error("Planner tests must never call real Stripe"); });
});

describe("personal planner authentication and preserved existing records", () => {
  it("requires authentication for every private read, create, edit, and delete", async () => {
    const client = caller(false);
    const attempts = [
      client.overview(), client.createTrip(trip),
      client.updateTrip({ id: 3, ...trip }), client.deleteTrip({ id: 3 }),
      client.createNote({ content: "Idea" }), client.updateNote({ id: 4, content: "Idea" }),
      client.deleteNote({ id: 4 }),
    ];
    await Promise.all(attempts.map(attempt => expect(attempt).rejects.toMatchObject({ code: "UNAUTHORIZED" })));
    expect(db.getUserByOpenId).not.toHaveBeenCalled();
    expect(requireMembership).not.toHaveBeenCalled();
    expect(db.listSavedTrips).not.toHaveBeenCalled();
    expect(db.listPlanningNotes).not.toHaveBeenCalled();
    expect(stripeConstructor).not.toHaveBeenCalled();
    noWrites();
  });

  it("preserves existing private reads for a signed-in non-subscriber without asking for paid access", async () => {
    requireMembership.mockRejectedValue(new TRPCError({ code: "FORBIDDEN" }));
    expect(await caller().overview()).toEqual({
      trips: [{ id: 3, userId: 42, ...trip }],
      notes: [{ id: 4, userId: 42, content: "Saved private idea" }],
    });
    expect(db.getUserByOpenId).toHaveBeenCalledWith(mockUser.openId);
    expect(db.listSavedTrips).toHaveBeenCalledTimes(1);
    expect(db.listSavedTrips).toHaveBeenCalledWith(42);
    expect(db.listPlanningNotes).toHaveBeenCalledTimes(1);
    expect(db.listPlanningNotes).toHaveBeenCalledWith(42);
    expect(requireMembership).not.toHaveBeenCalled();
    expect(stripeConstructor).not.toHaveBeenCalled();
    noWrites();
  });

  it("preserves deletion of existing private trips and notes for a signed-in non-subscriber", async () => {
    requireMembership.mockRejectedValue(new TRPCError({ code: "FORBIDDEN" }));
    expect(await caller().deleteTrip({ id: 3 })).toEqual({ success: true });
    expect(await caller().deleteNote({ id: 4 })).toEqual({ success: true });
    expect(db.deleteSavedTrip).toHaveBeenCalledTimes(1);
    expect(db.deleteSavedTrip).toHaveBeenCalledWith(42, 3);
    expect(db.deletePlanningNote).toHaveBeenCalledTimes(1);
    expect(db.deletePlanningNote).toHaveBeenCalledWith(42, 4);
    expect(requireMembership).not.toHaveBeenCalled();
    expect(db.createSavedTrip).not.toHaveBeenCalled();
    expect(db.updateSavedTrip).not.toHaveBeenCalled();
    expect(db.createPlanningNote).not.toHaveBeenCalled();
    expect(db.updatePlanningNote).not.toHaveBeenCalled();
    expect(db.updateUserStripeIdentifiers).not.toHaveBeenCalled();
    expect(stripeConstructor).not.toHaveBeenCalled();
  });

  it("does not read, write, or check membership for a missing authenticated account", async () => {
    db.getUserByOpenId.mockResolvedValue(undefined);
    const client = caller();
    const attempts = [client.overview(), client.createTrip(trip), client.updateTrip({ id: 3, ...trip }),
      client.deleteTrip({ id: 3 }), client.createNote({ content: "Idea" }),
      client.updateNote({ id: 4, content: "Idea" }), client.deleteNote({ id: 4 })];
    await Promise.all(attempts.map(attempt => expect(attempt).rejects.toMatchObject({ code: "NOT_FOUND" })));
    expect(db.listSavedTrips).not.toHaveBeenCalled();
    expect(db.listPlanningNotes).not.toHaveBeenCalled();
    expect(requireMembership).not.toHaveBeenCalled();
    noWrites();
  });
});

describe("membership is mandatory for every planner create and edit", () => {
  const protectedWrites = [
    { name: "create trip", run: () => caller().createTrip(trip), write: db.createSavedTrip },
    { name: "edit trip", run: () => caller().updateTrip({ id: 3, ...trip }), write: db.updateSavedTrip },
    { name: "create note", run: () => caller().createNote({ content: "Idea" }), write: db.createPlanningNote },
    { name: "edit note", run: () => caller().updateNote({ id: 4, content: "Updated idea" }), write: db.updatePlanningNote },
  ];

  it.each(protectedWrites)("checks membership before allowing $name", async ({ run, write }) => {
    expect(await run()).toEqual({ success: true });
    expect(requireMembership).toHaveBeenCalledTimes(1);
    expect(requireMembership).toHaveBeenCalledWith(mockUser);
    expect(write).toHaveBeenCalledTimes(1);
    expect(requireMembership.mock.invocationCallOrder[0]).toBeLessThan(write.mock.invocationCallOrder[0]);
    expect(stripeConstructor).not.toHaveBeenCalled();
    expect(db.updateUserStripeIdentifiers).not.toHaveBeenCalled();
  });

  it.each(protectedWrites)("performs no DB writes when membership denies $name", async ({ run }) => {
    requireMembership.mockRejectedValue(new TRPCError({ code: "FORBIDDEN", message: "Active membership or trial required" }));
    await expect(run()).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(requireMembership).toHaveBeenCalledTimes(1);
    expect(requireMembership).toHaveBeenCalledWith(mockUser);
    expect(stripeConstructor).not.toHaveBeenCalled();
    noWrites();
  });

  it.each(protectedWrites)("fails closed without any DB writes when membership lookup fails for $name", async ({ run }) => {
    requireMembership.mockRejectedValue(new Error("mock billing unavailable"));
    await expect(run()).rejects.toMatchObject({ code: "INTERNAL_SERVER_ERROR" });
    expect(requireMembership).toHaveBeenCalledTimes(1);
    expect(requireMembership).toHaveBeenCalledWith(mockUser);
    noWrites();
  });
});

describe("all planner operations remain scoped to the authenticated database user", () => {
  it("passes the authenticated user ID to every mock create, update, delete and read", async () => {
    const client = caller();
    await client.overview();
    await client.createTrip(trip);
    await client.updateTrip({ id: 3, ...trip });
    await client.deleteTrip({ id: 3 });
    await client.createNote({ content: "Idea" });
    await client.updateNote({ id: 4, content: "Updated idea" });
    await client.deleteNote({ id: 4 });
    expect(db.listSavedTrips).toHaveBeenCalledWith(42);
    expect(db.listPlanningNotes).toHaveBeenCalledWith(42);
    expect(db.createSavedTrip).toHaveBeenCalledWith({ userId: 42, ...trip, startDate: null, endDate: null, notes: null });
    expect(db.updateSavedTrip).toHaveBeenCalledWith(42, 3, { ...trip, startDate: null, endDate: null, notes: null });
    expect(db.deleteSavedTrip).toHaveBeenCalledWith(42, 3);
    expect(db.createPlanningNote).toHaveBeenCalledWith({ userId: 42, content: "Idea" });
    expect(db.updatePlanningNote).toHaveBeenCalledWith(42, 4, "Updated idea");
    expect(db.deletePlanningNote).toHaveBeenCalledWith(42, 4);
    expect(requireMembership).toHaveBeenCalledTimes(4);
    expect(db.updateUserStripeIdentifiers).not.toHaveBeenCalled();
    expect(stripeConstructor).not.toHaveBeenCalled();
  });

  it("uses the freshly loaded database account instead of a stale context's user ID", async () => {
    const freshAccount = { ...mockUser, id: 73 };
    db.getUserByOpenId.mockResolvedValue(freshAccount);
    const client = caller();
    await client.overview();
    await client.createTrip(trip);
    await client.updateTrip({ id: 3, ...trip });
    await client.deleteTrip({ id: 3 });
    await client.createNote({ content: "Idea" });
    await client.updateNote({ id: 4, content: "Updated" });
    await client.deleteNote({ id: 4 });
    expect(requireMembership).toHaveBeenCalledWith(freshAccount);
    expect(db.listSavedTrips).toHaveBeenCalledWith(73);
    expect(db.listPlanningNotes).toHaveBeenCalledWith(73);
    expect(db.createSavedTrip).toHaveBeenCalledWith(expect.objectContaining({ userId: 73 }));
    expect(db.updateSavedTrip).toHaveBeenCalledWith(73, 3, expect.any(Object));
    expect(db.deleteSavedTrip).toHaveBeenCalledWith(73, 3);
    expect(db.createPlanningNote).toHaveBeenCalledWith({ userId: 73, content: "Idea" });
    expect(db.updatePlanningNote).toHaveBeenCalledWith(73, 4, "Updated");
    expect(db.deletePlanningNote).toHaveBeenCalledWith(73, 4);
  });

  it("cannot overwrite ownership using extra userId fields in create/edit/delete input", async () => {
    const client = caller();
    await client.createTrip({ ...trip, userId: 99 } as never);
    await client.updateTrip({ ...trip, id: 3, userId: 99 } as never);
    await client.deleteTrip({ id: 3, userId: 99 } as never);
    await client.createNote({ content: "Idea", userId: 99 } as never);
    await client.updateNote({ id: 4, content: "Updated", userId: 99 } as never);
    await client.deleteNote({ id: 4, userId: 99 } as never);
    expect(db.createSavedTrip).toHaveBeenCalledWith(expect.objectContaining({ userId: 42 }));
    expect(db.updateSavedTrip).toHaveBeenCalledWith(42, 3, expect.not.objectContaining({ userId: 99 }));
    expect(db.deleteSavedTrip).toHaveBeenCalledWith(42, 3);
    expect(db.createPlanningNote).toHaveBeenCalledWith({ userId: 42, content: "Idea" });
    expect(db.updatePlanningNote).toHaveBeenCalledWith(42, 4, "Updated");
    expect(db.deletePlanningNote).toHaveBeenCalledWith(42, 4);
  });

  it("does not expose or mutate another user's record when supplied guessed IDs (in-memory mock only)", async () => {
    const foreignTrip = { id: 900, userId: 99, ...trip };
    const foreignNote = { id: 901, userId: 99, content: "Other user's private note" };
    const trips = new Map([[foreignTrip.id, { ...foreignTrip }]]);
    const notes = new Map([[foreignNote.id, { ...foreignNote }]]);
    db.listSavedTrips.mockImplementation(async (userId: number) => [...trips.values()].filter(record => record.userId === userId));
    db.listPlanningNotes.mockImplementation(async (userId: number) => [...notes.values()].filter(record => record.userId === userId));
    db.updateSavedTrip.mockImplementation(async (userId: number, id: number, values: object) => {
      const record = trips.get(id); if (record?.userId === userId) trips.set(id, { ...record, ...values });
    });
    db.deleteSavedTrip.mockImplementation(async (userId: number, id: number) => { if (trips.get(id)?.userId === userId) trips.delete(id); });
    db.updatePlanningNote.mockImplementation(async (userId: number, id: number, content: string) => {
      const record = notes.get(id); if (record?.userId === userId) notes.set(id, { ...record, content });
    });
    db.deletePlanningNote.mockImplementation(async (userId: number, id: number) => { if (notes.get(id)?.userId === userId) notes.delete(id); });
    const client = caller();
    expect(await client.overview()).toEqual({ trips: [], notes: [] });
    await client.updateTrip({ ...trip, id: 900, title: "Attacker overwrite" });
    await client.deleteTrip({ id: 900 });
    await client.updateNote({ id: 901, content: "Attacker overwrite" });
    await client.deleteNote({ id: 901 });
    expect(db.updateSavedTrip).toHaveBeenCalledWith(42, 900, expect.any(Object));
    expect(db.deleteSavedTrip).toHaveBeenCalledWith(42, 900);
    expect(db.updatePlanningNote).toHaveBeenCalledWith(42, 901, "Attacker overwrite");
    expect(db.deletePlanningNote).toHaveBeenCalledWith(42, 901);
    expect(trips.get(900)).toEqual(foreignTrip);
    expect(notes.get(901)).toEqual(foreignNote);
    expect(db.updateUserStripeIdentifiers).not.toHaveBeenCalled();
  });
});

describe("planner validation before membership and persistence", () => {
  it("accepts a valid trip and normalizes whitespace", () => {
    expect(tripInputSchema.parse({ ...trip, title: "  Alaska expedition  ", notes: "  Compare cabins  " }))
      .toMatchObject({ title: "Alaska expedition", notes: "Compare cabins" });
    expect(noteInputSchema.parse({ content: "  Saved idea  " })).toEqual({ content: "Saved idea" });
  });

  it("rejects malformed dates, empty titles and empty notes", () => {
    expect(() => tripInputSchema.parse({ ...trip, title: "", startDate: "June" })).toThrow();
    expect(() => noteInputSchema.parse({ content: "   " })).toThrow();
  });

  it("rejects malformed writes without looking up an account or membership or writing anything", async () => {
    const client = caller();
    const attempts = [client.createTrip({ ...trip, title: " " }), client.updateTrip({ ...trip, id: 0 }),
      client.deleteTrip({ id: -1 }), client.createNote({ content: " " }),
      client.updateNote({ id: 4, content: "" }), client.deleteNote({ id: 0 })];
    await Promise.all(attempts.map(attempt => expect(attempt).rejects.toMatchObject({ code: "BAD_REQUEST" })));
    expect(db.getUserByOpenId).not.toHaveBeenCalled();
    expect(requireMembership).not.toHaveBeenCalled();
    noWrites();
  });
});
