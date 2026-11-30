/** This key contains only popup preferences, never an email address or consent data. */
export const NEWSLETTER_POPUP_STORAGE_KEY = "vaca.newsletter.popup.v1";
export const NEWSLETTER_POPUP_AUTO_OPEN_DELAY_MS = 8_000;
export const NEWSLETTER_POPUP_DISMISSAL_MS = 30 * 24 * 60 * 60 * 1_000;

type NewsletterPopupSuppression = {
  dismissedUntil?: number;
  subscribed?: true;
};

/** Invalid, outdated, or unavailable preferences must not break the sign-up form. */
export function parseNewsletterPopupSuppression(
  value: string | null
): NewsletterPopupSuppression {
  if (!value) return {};

  try {
    const parsed: unknown = JSON.parse(value);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
      return {};

    const preference = parsed as Record<string, unknown>;
    const suppression: NewsletterPopupSuppression = {};
    if (preference.subscribed === true) suppression.subscribed = true;
    if (
      typeof preference.dismissedUntil === "number" &&
      Number.isFinite(preference.dismissedUntil) &&
      preference.dismissedUntil > 0
    ) {
      suppression.dismissedUntil = preference.dismissedUntil;
    }
    return suppression;
  } catch {
    return {};
  }
}

/** Success is long-term; dismissal expires exactly 30 days after closing. */
export function shouldAutoOpenNewsletterPopup(
  value: string | null,
  nowMs: number
): boolean {
  const suppression = parseNewsletterPopupSuppression(value);
  return (
    suppression.subscribed !== true &&
    (suppression.dismissedUntil === undefined ||
      nowMs >= suppression.dismissedUntil)
  );
}

export function dismissedNewsletterPopupValue(nowMs: number): string {
  return JSON.stringify({
    dismissedUntil: nowMs + NEWSLETTER_POPUP_DISMISSAL_MS,
  });
}

export function subscribedNewsletterPopupValue(): string {
  return JSON.stringify({ subscribed: true });
}
