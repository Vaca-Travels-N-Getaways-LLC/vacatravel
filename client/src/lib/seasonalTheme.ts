// Temporary, single-season override. Expiry is the end of Sunday, November 1, 2026,
// at midnight entering Monday, November 2, America/New_York (EST).
export const HALLOWEEN_START = Date.parse("2026-10-30T00:00:00-04:00");
export const HALLOWEEN_END = Date.parse("2026-11-02T00:00:00-05:00");

export function seasonalThemeAt(now: number): "halloween" | null {
  return now >= HALLOWEEN_START && now < HALLOWEEN_END ? "halloween" : null;
}

export function installSeasonalTheme() {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const apply = () => {
    if (timer) clearTimeout(timer);
    const now = Date.now();
    const theme = seasonalThemeAt(now);
    if (theme) document.documentElement.dataset.season = theme;
    else delete document.documentElement.dataset.season;
    // Recheck at the exact cutoff, including already-open tabs. Visibility
    // changes also reconcile suspended/mobile tabs. No saved data is changed.
    if (now < HALLOWEEN_END) {
      timer = setTimeout(apply, Math.min(30_000, HALLOWEEN_END - now));
    }
  };
  apply();
  document.addEventListener("visibilitychange", apply);
  window.addEventListener("pageshow", apply);
  return () => {
    if (timer) clearTimeout(timer);
    document.removeEventListener("visibilitychange", apply);
    window.removeEventListener("pageshow", apply);
    delete document.documentElement.dataset.season;
  };
}
