import { describe, expect, it } from "vitest";
import type { TrpcContext } from "./_core/context";
import { appRouter } from "./routers";
import { noteInputSchema, tripInputSchema } from "./routers/planner";

function anonymousContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: { host: "example.test" } } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("planner", () => {
  it("requires authentication before returning private trips and notes", async () => {
    const caller = appRouter.createCaller(anonymousContext());
    await expect(caller.planner.overview()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("accepts a complete trip and normalizes surrounding whitespace", () => {
    const parsed = tripInputSchema.parse({
      title: "  Alaska expedition  ",
      destination: "  Southeast Alaska  ",
      startDate: "2027-06-04",
      endDate: "2027-06-12",
      status: "researching",
      notes: "  Compare cabins  ",
    });

    expect(parsed).toMatchObject({
      title: "Alaska expedition",
      destination: "Southeast Alaska",
      notes: "Compare cabins",
    });
  });

  it("rejects malformed dates, empty titles, and empty notes", () => {
    expect(() => tripInputSchema.parse({ title: "", destination: "Alaska", startDate: "June", status: "dreaming" })).toThrow();
    expect(() => noteInputSchema.parse({ content: "   " })).toThrow();
  });
});
