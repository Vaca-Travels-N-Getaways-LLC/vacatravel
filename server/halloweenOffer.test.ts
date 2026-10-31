import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import HalloweenOffer, { PROMOTION_DESTINATIONS, promotionInquiry } from "../client/src/components/HalloweenOffer";
import { HALLOWEEN_END, HALLOWEEN_START } from "../client/src/lib/seasonalTheme";

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
function renderAt(now: number) {
  vi.useFakeTimers();
  vi.setSystemTime(now);
  // Support the test runner's JSX transform without modifying production code.
  vi.stubGlobal("React", React);
  return renderToStaticMarkup(React.createElement(HalloweenOffer));
}

describe("approved Jamaica Halloween website promotion", () => {
  it("shows the exact discount and complimentary flights and resort stays for guests 3 and 4", () => {
    const html = renderAt(HALLOWEEN_START + 1_000);
    expect(html).toContain("Jamaica");
    expect(html).toContain("50% off");
    expect(html).toContain("3rd &amp; 4th guests free");
    expect(html).toContain("Complimentary flights and resort stays for the 3rd and 4th guests.");
    expect(html).toContain("Ends Sunday, November 1, at midnight Eastern.");
    expect(html).toContain("sms:+16175280206");
    expect(html).toContain("Subject to availability");
    expect(html).not.toContain("checkout.stripe.com");
  });
  it("includes Jamaica, Caribbean, South America and Las Vegas in the same offer", () => {
    expect(PROMOTION_DESTINATIONS).toEqual(["Jamaica", "Caribbean", "South America", "Las Vegas"]);
    const html = renderAt(HALLOWEEN_START + 1_000);
    for (const destination of PROMOTION_DESTINATIONS) expect(html).toContain(destination);
    expect(html).toContain('aria-label="Choose your promotion destination"');
  });
  it("preserves the approved benefits in every destination-specific inquiry", () => {
    for (const destination of PROMOTION_DESTINATIONS) {
      const inquiry = promotionInquiry(destination);
      expect(inquiry).toContain(`${destination} Halloween flight-and-resort package`);
      expect(inquiry).toContain("50% off");
      expect(inquiry).toContain("complimentary flights and resort stays for the 3rd and 4th guests");
      expect(inquiry).toContain("full booking terms");
    }
  });
  it("is not rendered before Halloween or at/after the end-of-Sunday cutoff", () => {
    expect(renderAt(HALLOWEEN_START - 1)).toBe("");
    expect(renderAt(HALLOWEEN_END)).toBe("");
    expect(renderAt(HALLOWEEN_END + 1)).toBe("");
  });
});
