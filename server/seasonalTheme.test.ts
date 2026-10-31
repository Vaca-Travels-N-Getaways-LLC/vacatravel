import { afterEach, describe, expect, it, vi } from "vitest";
import { HALLOWEEN_END, HALLOWEEN_START, installSeasonalTheme, seasonalThemeAt } from "../client/src/lib/seasonalTheme";

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("temporary Halloween theme", () => {
  it("is active only during the approved Halloween period", () => {
    expect(seasonalThemeAt(HALLOWEEN_START - 1)).toBeNull();
    expect(seasonalThemeAt(HALLOWEEN_START)).toBe("halloween");
    expect(seasonalThemeAt(HALLOWEEN_END - 1)).toBe("halloween");
    expect(seasonalThemeAt(HALLOWEEN_END)).toBeNull();
    expect(seasonalThemeAt(HALLOWEEN_END + 86_400_000)).toBeNull();
  });
  it("uses the end of Sunday November 1 at midnight Eastern after the DST change", () => {
    expect(new Date(HALLOWEEN_END).toISOString()).toBe("2026-11-02T05:00:00.000Z");
  });
  it("removes the seasonal override at the cutoff even in an already-open tab", () => {
    vi.useFakeTimers();
    vi.setSystemTime(HALLOWEEN_END - 1_000);
    const dataset: Record<string, string> = {};
    vi.stubGlobal("document", { documentElement: { dataset }, addEventListener: vi.fn(), removeEventListener: vi.fn() });
    vi.stubGlobal("window", { addEventListener: vi.fn(), removeEventListener: vi.fn() });
    const cleanup = installSeasonalTheme();
    expect(dataset.season).toBe("halloween");
    vi.advanceTimersByTime(1_000);
    expect(dataset.season).toBeUndefined();
    cleanup();
    expect(vi.getTimerCount()).toBe(0);
  });
});
