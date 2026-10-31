import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import HalloweenOffer from "../client/src/components/HalloweenOffer";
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
  it("is not rendered before Halloween or at/after the end-of-Sunday cutoff", () => {
    expect(renderAt(HALLOWEEN_START - 1)).toBe("");
    expect(renderAt(HALLOWEEN_END)).toBe("");
    expect(renderAt(HALLOWEEN_END + 1)).toBe("");
  });
});
