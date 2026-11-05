// This agency promotion is independent of the older four-destination offer.
// Starts November 5, 2026 in America/New_York (Eastern Standard Time).
// Available through December 1 at 11:59 p.m.; expires entering December 2.
export const BLACK_FRIDAY_START = Date.parse("2026-11-05T00:00:00-05:00");
export const BLACK_FRIDAY_END = Date.parse("2026-12-02T00:00:00-05:00");
export const BLACK_FRIDAY_DEADLINE_LABEL =
  "Ends Tuesday, December 1, 2026, at 11:59 p.m. Eastern.";

export function blackFridayActiveAt(now: number): boolean {
  return now >= BLACK_FRIDAY_START && now < BLACK_FRIDAY_END;
}
