/**
 * The search, mobile menu, cart and filter drawers are code-split so they don't slow the first paint.
 * Their code is fetched the first time the visitor does anything (touch, scroll, mouse or key), so
 * they open instantly when tapped without adding to the initial page load.
 */
let started = false;

export function preloadChrome() {
  if (started) return;
  started = true;
  void import("./search-overlay");
  void import("./mobile-menu");
  void import("./cart-drawer");
  void import("@/components/ui/drawer");
}

/** Call once on mount: preloads on the visitor's first interaction. */
export function schedulePreloadChrome() {
  if (started || typeof window === "undefined") return () => {};
  const events = ["pointerdown", "pointermove", "touchstart", "scroll", "keydown"] as const;
  const stop = () => events.forEach((e) => window.removeEventListener(e, run));
  const run = () => {
    stop();
    preloadChrome();
  };
  events.forEach((e) => window.addEventListener(e, run, { passive: true }));
  return stop;
}
