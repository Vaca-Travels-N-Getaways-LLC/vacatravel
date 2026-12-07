import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import BlackFridayOffer, { blackFridayInquiry } from "../client/src/components/BlackFridayOffer";
import {
  BLACK_FRIDAY_START,
  BLACK_FRIDAY_END,
  BLACK_FRIDAY_DEADLINE_LABEL,
  blackFridayActiveAt,
} from "../client/src/lib/blackFridayPromotion";
import { PROMOTION_END, promotionActiveAt } from "../client/src/lib/promotion";
import { withoutSportsNavigation } from "./testUtils/sportsNavigationScope";

// Real hooks for static rendering; a small mocked host exercises the effect in
// this project's Node test environment without adding a DOM dependency.
const hooks = vi.hoisted(() => ({
  enabled: false,
  active: undefined as boolean | undefined,
  effects: [] as Array<() => void | (() => void)>,
}));
vi.mock("react", async importOriginal => {
  const actual = await importOriginal<typeof import("react")>();
  return {
    ...actual,
    useState: (initial: boolean | (() => boolean)) => {
      if (!hooks.enabled) return actual.useState(initial);
      if (hooks.active === undefined) {
        hooks.active = typeof initial === "function" ? initial() : initial;
      }
      return [hooks.active, (value: boolean) => { hooks.active = value; }];
    },
    useEffect: (effect: () => void | (() => void), deps: unknown[]) => {
      if (!hooks.enabled) return actual.useEffect(effect, deps);
      hooks.effects.push(effect);
    },
  };
});

const DEADLINE = "Ends Tuesday, December 1, 2026, at 11:59 p.m. Eastern.";
let unmount: (() => void) | undefined;
afterEach(() => {
  unmount?.();
  unmount = undefined;
  hooks.enabled = false;
  hooks.active = undefined;
  hooks.effects.length = 0;
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function renderAt(now: number) {
  vi.useFakeTimers();
  vi.setSystemTime(now);
  vi.stubGlobal("React", React);
  return renderToStaticMarkup(React.createElement(BlackFridayOffer));
}

function mountAt(now: number) {
  vi.useFakeTimers();
  vi.setSystemTime(now);
  vi.stubGlobal("React", React);
  const documentEvents = new EventTarget();
  const windowEvents = new EventTarget();
  vi.stubGlobal("document", documentEvents);
  vi.stubGlobal("window", windowEvents);
  const removeDocument = vi.spyOn(documentEvents, "removeEventListener");
  const removeWindow = vi.spyOn(windowEvents, "removeEventListener");
  hooks.enabled = true;
  BlackFridayOffer();
  unmount = hooks.effects[0]() || undefined;
  const html = () => {
    const element = BlackFridayOffer();
    return element ? renderToStaticMarkup(element) : "";
  };
  return { html, documentEvents, windowEvents, removeDocument, removeWindow };
}

function original(path: string) {
  return execFileSync("git", ["show", `8e55a3d9:${path}`], { encoding: "utf8" });
}

describe("separate Black Friday agency promotion", () => {
  it("renders the exact approved discount, current service scope, and agency caveats", () => {
    const html = renderAt(BLACK_FRIDAY_START);
    expect(html).toContain('id="black-friday-offer"');
    expect(html).toContain("Black Friday agency promotion");
    expect(html).toContain("Vaca Travels &amp; Getaways LLC");
    expect(html).toContain("50% off everything.");
    expect(html).toContain("Our agency’s own Black Friday promotion: 50% off everything—flights, cruises, resorts, hotels, car rentals, and our other current travel services.");
    expect(html).toContain("Inquire with Vaca Travels &amp; Getaways LLC for pricing, availability, and full promotion and booking terms before booking.");
    expect(html).toContain("This is an agency promotion, not a universal supplier discount.");
    expect(html).toContain("Supplier bookings do not automatically receive this agency discount.");
    expect(html).not.toContain("Separate from our four-destination limited-time offer.");
    expect(html).not.toContain("Cruise image is illustrative.");
    expect(html).not.toMatch(/3rd|4th|third|fourth|complimentary|guests?\s+free|giveaway|\$\d/i);
  });

  it("shows the exact Eastern deadline and midnight expiry with unchanged brand contacts", () => {
    const html = renderAt(BLACK_FRIDAY_START);
    expect(BLACK_FRIDAY_DEADLINE_LABEL).toBe(DEADLINE);
    expect(html).toContain(DEADLINE);
    expect(html).toMatch(/datetime="2026-12-01T23:59:00-05:00"/i);
    expect(html).toContain("Available starting November 5, 2026.");
    expect(html).toContain("Expires entering Wednesday, December 2, at 12:00 a.m. Eastern Standard Time.");
    expect(html).toContain("617-528-0206");
    expect(html).toContain("sms:+16175280206");
    expect(html).toContain('href="tel:+16175280206"');
    expect(html).toContain("mailto:Vtng25@vacatravelgetawaysllc.com");
    expect(html).not.toContain("https://vacatravel.xyz");
    expect(html).toContain("Inquire about Black Friday");
    expect(html).not.toMatch(/checkout\.stripe\.com|createCheckout|\/book-it-yourself/);
    expect(html).toContain(encodeURIComponent(blackFridayInquiry()));
  });

  it("keeps the SMS/email inquiry specific to this agency promotion without guest giveaways", () => {
    const inquiry = blackFridayInquiry();
    expect(inquiry).toBe("Hi Vaca Travels! I’m interested in your agency’s own Black Friday promotion: 50% off everything—flights, cruises, resorts, hotels, car rentals, and your other current travel services. Please send pricing, availability, and full promotion and booking terms before I book. I understand supplier bookings do not automatically receive this agency discount.");
    expect(inquiry).not.toMatch(/3rd|4th|third|fourth|complimentary|guests?\s+free|Halloween|giveaway|\$\d/i);
  });

  it("uses EST for November 5 inclusive through December 2 exclusive", () => {
    expect(new Date(BLACK_FRIDAY_START).toISOString()).toBe("2026-11-05T05:00:00.000Z");
    expect(new Date(BLACK_FRIDAY_END).toISOString()).toBe("2026-12-02T05:00:00.000Z");
    expect(blackFridayActiveAt(BLACK_FRIDAY_START - 1)).toBe(false);
    expect(blackFridayActiveAt(BLACK_FRIDAY_START)).toBe(true);
    expect(blackFridayActiveAt(BLACK_FRIDAY_END - 1)).toBe(true);
    expect(blackFridayActiveAt(BLACK_FRIDAY_END)).toBe(false);
    expect(blackFridayActiveAt(BLACK_FRIDAY_END + 1)).toBe(false);
  });

  it.each([
    "2026-11-05T00:00:00-05:00",
    "2026-11-05T13:06:39-05:00",
    "2026-11-11T00:00:00-05:00",
    "2026-11-27T12:00:00-05:00",
    "2026-12-01T23:59:00-05:00",
    "2026-12-01T23:59:59.999-05:00",
  ])("is visible during its own window at %s", iso => {
    expect(renderAt(Date.parse(iso))).toContain(DEADLINE);
  });

  it.each([BLACK_FRIDAY_START - 1, BLACK_FRIDAY_END, BLACK_FRIDAY_END + 1])(
    "does not render outside the promotion window at %s", now => {
      expect(renderAt(now)).toBe("");
    },
  );

  it("automatically disappears at exact midnight in an already-open tab", () => {
    const host = mountAt(BLACK_FRIDAY_END - 30_001);
    expect(host.html()).toContain(DEADLINE);
    vi.advanceTimersByTime(30_000);
    expect(host.html()).toContain(DEADLINE);
    vi.advanceTimersByTime(1);
    expect(host.html()).toBe("");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("automatically appears at the exact start in an already-open tab", () => {
    const host = mountAt(BLACK_FRIDAY_START - 1);
    expect(host.html()).toBe("");
    vi.advanceTimersByTime(1);
    expect(host.html()).toContain(DEADLINE);
  });

  it.each(["visibilitychange", "pageshow"])(
    "rechecks expiry on %s after a suspended tab or restored page", eventName => {
      const host = mountAt(BLACK_FRIDAY_END - 60_000);
      expect(host.html()).toContain(DEADLINE);
      vi.setSystemTime(BLACK_FRIDAY_END);
      const target = eventName === "visibilitychange" ? host.documentEvents : host.windowEvents;
      target.dispatchEvent(new Event(eventName));
      expect(host.html()).toBe("");
      expect(vi.getTimerCount()).toBe(0);
    },
  );

  it("cleans up both listeners and its pending timer on unmount", () => {
    const host = mountAt(BLACK_FRIDAY_START);
    expect(vi.getTimerCount()).toBe(1);
    unmount?.();
    unmount = undefined;
    expect(vi.getTimerCount()).toBe(0);
    expect(host.removeDocument).toHaveBeenCalledWith("visibilitychange", expect.any(Function));
    expect(host.removeWindow).toHaveBeenCalledWith("pageshow", expect.any(Function));
  });

  it("preserves the original destination offer and expiry, independently", () => {
    for (const path of ["client/src/components/HalloweenOffer.tsx", "client/src/lib/promotion.ts"]) {
      expect(readFileSync(path, "utf8")).toBe(original(path));
    }
    expect(new Date(PROMOTION_END).toISOString()).toBe("2026-11-11T05:00:00.000Z");
    expect(promotionActiveAt(BLACK_FRIDAY_START)).toBe(true);
    expect(promotionActiveAt(PROMOTION_END)).toBe(false);
    expect(blackFridayActiveAt(PROMOTION_END)).toBe(true);
  });

  it("adds only an import and insertion immediately above HalloweenOffer on Home", () => {
    const path = "client/src/pages/Home.tsx";
    const home = readFileSync(path, "utf8");
    expect(home).toContain("            <BlackFridayOffer />\n            <HalloweenOffer />");
    expect(withoutSportsNavigation(path, home)
      .replace('import BlackFridayOffer from "@/components/BlackFridayOffer";\n', "")
      .replace("            <BlackFridayOffer />\n", "")
      .replace('import NewsletterSignup from "@/components/NewsletterSignup";\n', "")
      .replace("                <NewsletterSignup />\n", "")
    ).toBe(original(path));
  });
});
