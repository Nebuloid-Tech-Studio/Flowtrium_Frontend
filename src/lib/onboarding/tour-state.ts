/**
 * Where the onboarding tour is: which pages it visits (paths, in order) and which one is
 * showing. Kept in this browser only; the tour is a convenience, so losing it is harmless.
 */

export interface TourState {
  paths: string[];
  index: number;
}

const KEY = "flowtrium.onboardingTour";
const EVENT = "flowtrium:tour-changed";

export function readTour(): TourState | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const state = JSON.parse(raw) as TourState;
    if (!Array.isArray(state.paths) || state.paths.length === 0) return null;
    return { paths: state.paths, index: Math.min(Math.max(0, state.index | 0), state.paths.length - 1) };
  } catch {
    return null;
  }
}

export function writeTour(state: TourState | null): void {
  try {
    if (state) window.localStorage.setItem(KEY, JSON.stringify(state));
    else window.localStorage.removeItem(KEY);
  } catch {
    // Storage blocked (private mode): the tour still works until the page reloads.
  }
  window.dispatchEvent(new Event(EVENT));
}

export function onTourChange(listener: () => void): () => void {
  window.addEventListener(EVENT, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(EVENT, listener);
    window.removeEventListener("storage", listener);
  };
}
