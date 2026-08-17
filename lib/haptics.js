// Tiny haptics layer. Progressive enhancement only: feature-detected, silent
// on anything without the Vibration API (iOS Safari included), and every pulse
// is short and single so it reads as a refined tap, never a buzz.
function vibrate(ms) {
  if (typeof navigator === "undefined" || !("vibrate" in navigator)) return;
  try {
    navigator.vibrate(ms);
  } catch {
    /* some browsers throw before a user gesture — that's fine */
  }
}

export const haptic = {
  /** Advancing a step in the voice workflow. */
  tap: () => vibrate(8),
  /** Selecting a station hotspot or a globe point. */
  select: () => vibrate(6),
  /** A successful send / submit / checkout. */
  confirm: () => vibrate(18),
};
