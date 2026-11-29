/**
 * Shared readiness signal for the cosmic starfield background.
 *
 * The starfield is drawn by browser code (canvas + CSS), not downloaded as a
 * media file. This module lets the background report its first painted frame so
 * the landing-page notice can say "active" only when the stars really are up.
 */

export const COSMIC_NOTICE_SEEN_KEY = "gavelmind-cosmic-notice-seen";

type Listener = () => void;

const listeners = new Set<Listener>();
let ready = false;

/** Subscribe to the starfield's first painted frame; fires at once if already painted. */
export function subscribeCosmicReady(listener: Listener): () => void {
  if (ready) {
    listener();
    return () => {};
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Mark the starfield as painted. Safe to call more than once; only the first counts. */
export function markCosmicReady(): void {
  if (ready) return;
  ready = true;
  const pending = [...listeners];
  listeners.clear();
  pending.forEach((l) => l());
}

/** Test-only: return the readiness signal to its pre-mount state. */
export function resetCosmicReadyForTest(): void {
  ready = false;
  listeners.clear();
}

interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function browserStorage(): StorageLike | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

/** True once an earlier visit already saw the notice. Never throws (private mode, blocked storage). */
export function hasSeenCosmicNotice(): boolean {
  try {
    return browserStorage()?.getItem(COSMIC_NOTICE_SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

/** Record that this device has seen the notice, so it is shown once per device. */
export function markCosmicNoticeSeen(): void {
  try {
    browserStorage()?.setItem(COSMIC_NOTICE_SEEN_KEY, "1");
  } catch {
    // Storage unavailable (private mode): the notice simply shows again next visit.
  }
}
