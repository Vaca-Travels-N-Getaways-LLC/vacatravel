import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import HalloweenOffer, { PROMOTION_DESTINATIONS, promotionInquiry } from "../client/src/components/HalloweenOffer";
import { HALLOWEEN_END, seasonalThemeAt } from "../client/src/lib/seasonalTheme";
import { PROMOTION_START, PROMOTION_END, PROMOTION_DEADLINE_LABEL, promotionActiveAt } from "../client/src/lib/promotion";

const DEADLINE = "Ends Tuesday, November 10, 2026, at 11:59 p.m. Eastern.";
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
function renderAt(now: number) {
  vi.useFakeTimers();
  vi.setSystemTime(now);
  vi.stubGlobal("React", React);
  return renderToStaticMarkup(React.createElement(HalloweenOffer));
}

describe("limited-time destination promotion", () => {
  it("shows the exact unchanged discount and complimentary flights and resort stays for guests 3 and 4", () => {
    const html = renderAt(PROMOTION_START + 1_000);
    expect(html).toContain("Jamaica");
    expect(html).toContain("50% off");
    expect(html).toContain("3rd &amp; 4th guests free");
    expect(html).toContain("Complimentary flights and resort stays for the 3rd and 4th guests.");
    expect(html).toContain(DEADLINE);
    expect(html).toContain("Expires entering Wednesday, November 11.");
    expect(html).toContain("sms:+16175280206");
    expect(html).toContain("Subject to availability");
    expect(html).not.toContain("checkout.stripe.com");
  });
  it("includes the same four destinations", () => {
    expect(PROMOTION_DESTINATIONS).toEqual(["Jamaica", "Caribbean", "South America", "Las Vegas"]);
    const html = renderAt(PROMOTION_START + 1_000);
    for (const destination of PROMOTION_DESTINATIONS) expect(html).toContain(destination);
    expect(html).toContain('aria-label="Choose your promotion destination"');
  });
  it("preserves all benefits in destination-specific inquiries with natural post-Halloween wording", () => {
    for (const destination of PROMOTION_DESTINATIONS) {
      const inquiry = promotionInquiry(destination);
      expect(inquiry).toContain(`${destination} limited-time flight-and-resort package`);
      expect(inquiry).toContain("50% off");
      expect(inquiry).toContain("complimentary flights and resort stays for the 3rd and 4th guests");
      expect(inquiry).toContain("full booking terms");
      expect(inquiry).not.toContain("Halloween");
    }
  });
  it("continues after the unchanged end-of-Sunday Halloween theme cutoff", () => {
    expect(new Date(HALLOWEEN_END).toISOString()).toBe("2026-11-02T05:00:00.000Z");
    expect(seasonalThemeAt(HALLOWEEN_END - 1)).toBe("halloween");
    expect(seasonalThemeAt(HALLOWEEN_END)).toBeNull();
    expect(promotionActiveAt(HALLOWEEN_END)).toBe(true);
    expect(renderAt(HALLOWEEN_END)).toContain(DEADLINE);
  });
  it("remains visible from November 2 through the final minute on November 10", () => {
    for (const iso of ["2026-11-02T00:00:00-05:00", "2026-11-05T12:00:00-05:00", "2026-11-10T23:59:00-05:00", "2026-11-10T23:59:59.999-05:00"]) {
      const time = Date.parse(iso);
      expect(seasonalThemeAt(time)).toBeNull();
      expect(promotionActiveAt(time)).toBe(true);
      const html = renderAt(time);
      expect(html).toContain("Vaca Travels limited-time deal");
      expect(html).toContain(DEADLINE);
      expect(html).not.toMatch(/Halloween|Ends Sunday|midnight Eastern|November 1,/);
    }
  });
  it("uses Eastern Standard Time for the new deadline and expires entering November 11", () => {
    expect(PROMOTION_DEADLINE_LABEL).toBe(DEADLINE);
    expect(new Date(PROMOTION_END).toISOString()).toBe("2026-11-11T05:00:00.000Z");
    expect(promotionActiveAt(PROMOTION_END - 1)).toBe(true);
    expect(promotionActiveAt(PROMOTION_END)).toBe(false);
  });
  it("does not render before the original start date or at/after the new expiry", () => {
    expect(renderAt(PROMOTION_START - 1)).toBe("");
    expect(renderAt(PROMOTION_END)).toBe("");
    expect(renderAt(PROMOTION_END + 1)).toBe("");
  });
});
