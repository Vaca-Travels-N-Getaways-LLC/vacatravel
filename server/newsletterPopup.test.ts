import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  dismissedNewsletterPopupValue,
  NEWSLETTER_POPUP_AUTO_OPEN_DELAY_MS,
  NEWSLETTER_POPUP_DISMISSAL_MS,
  parseNewsletterPopupSuppression,
  shouldAutoOpenNewsletterPopup,
  subscribedNewsletterPopupValue,
} from "../client/src/lib/newsletterPopup";

const NOW = Date.UTC(2026, 10, 30, 12);

describe("newsletter popup preferences", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("allows automatic opening for a visitor without stored preferences", () => {
    expect(shouldAutoOpenNewsletterPopup(null, Date.now())).toBe(true);
  });

  it.each([
    "",
    "not-json",
    "null",
    "[]",
    "true",
    "42",
    '{"dismissedUntil":"tomorrow"}',
    '{"dismissedUntil":-1}',
    '{"dismissedUntil":1e999}',
    '{"subscribed":"true"}',
  ])("safely ignores invalid preferences: %s", value => {
    expect(shouldAutoOpenNewsletterPopup(value, Date.now())).toBe(true);
  });

  it("waits eight seconds before the automatic-open decision", () => {
    const open = vi.fn();
    setTimeout(() => {
      if (shouldAutoOpenNewsletterPopup(null, Date.now())) open();
    }, NEWSLETTER_POPUP_AUTO_OPEN_DELAY_MS);

    vi.advanceTimersByTime(7_999);
    expect(open).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(open).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(60_000);
    expect(open).toHaveBeenCalledOnce();
  });

  it("lets a cancelled timer avoid opening after the component unmounts", () => {
    const open = vi.fn();
    const timer = setTimeout(open, NEWSLETTER_POPUP_AUTO_OPEN_DELAY_MS);
    clearTimeout(timer);
    vi.advanceTimersByTime(NEWSLETTER_POPUP_AUTO_OPEN_DELAY_MS);
    expect(open).not.toHaveBeenCalled();
  });

  it("suppresses a dismissal for exactly 30 days", () => {
    const preference = dismissedNewsletterPopupValue(Date.now());
    expect(NEWSLETTER_POPUP_DISMISSAL_MS).toBe(30 * 24 * 60 * 60 * 1_000);
    expect(shouldAutoOpenNewsletterPopup(preference, Date.now())).toBe(false);

    vi.advanceTimersByTime(NEWSLETTER_POPUP_DISMISSAL_MS - 1);
    expect(shouldAutoOpenNewsletterPopup(preference, Date.now())).toBe(false);
    vi.advanceTimersByTime(1);
    expect(shouldAutoOpenNewsletterPopup(preference, Date.now())).toBe(true);
  });

  it("keeps a successful sign-up suppressed long-term", () => {
    const preference = subscribedNewsletterPopupValue();
    expect(shouldAutoOpenNewsletterPopup(preference, Date.now())).toBe(false);
    vi.setSystemTime(Date.UTC(2056, 10, 30));
    expect(shouldAutoOpenNewsletterPopup(preference, Date.now())).toBe(false);
  });

  it("gives success precedence over an expired dismissal", () => {
    const preference = JSON.stringify({
      dismissedUntil: NOW - 1,
      subscribed: true,
    });
    expect(shouldAutoOpenNewsletterPopup(preference, Date.now())).toBe(false);
  });

  it("rechecks preferences at the eight-second deadline", () => {
    let preference: string | null = null;
    const open = vi.fn();
    setTimeout(() => {
      if (shouldAutoOpenNewsletterPopup(preference, Date.now())) open();
    }, NEWSLETTER_POPUP_AUTO_OPEN_DELAY_MS);

    vi.advanceTimersByTime(4_000);
    preference = subscribedNewsletterPopupValue();
    vi.advanceTimersByTime(4_000);
    expect(open).not.toHaveBeenCalled();
  });

  it("serializes only suppression flags or timestamps, never contact data", () => {
    expect(JSON.parse(dismissedNewsletterPopupValue(NOW))).toEqual({
      dismissedUntil: NOW + NEWSLETTER_POPUP_DISMISSAL_MS,
    });
    expect(JSON.parse(subscribedNewsletterPopupValue())).toEqual({
      subscribed: true,
    });
    expect(
      parseNewsletterPopupSuppression(
        '{"subscribed":true,"email":"private@example.com","consent":true}'
      )
    ).toEqual({ subscribed: true });
  });
});
