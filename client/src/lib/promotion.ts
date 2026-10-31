// The destination deal runs independently of the Halloween visual theme.
// Available through Tuesday, November 10, 2026, 11:59 p.m. America/New_York;
// expires at midnight entering Wednesday, November 11 (Eastern Standard Time).
export const PROMOTION_START = Date.parse("2026-10-30T00:00:00-04:00");
export const PROMOTION_END = Date.parse("2026-11-11T00:00:00-05:00");
export const PROMOTION_DEADLINE_LABEL = "Ends Tuesday, November 10, 2026, at 11:59 p.m. Eastern.";

export function promotionActiveAt(now: number): boolean {
  return now >= PROMOTION_START && now < PROMOTION_END;
}
