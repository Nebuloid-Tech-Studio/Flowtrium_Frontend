/**
 * Activity Tracking's pure rules, kept apart from the UI so they can be tested.
 *
 * A person is working now only when their session is still open AND WorkZen reports its heartbeat as fresh. An open
 * row alone is not enough: a session whose device has gone offline stays open with no end time until WorkZen closes it.
 */
export interface TrackedSession {
  endedAt: string | null;
  /** WorkZen's own freshness check. Missing means WorkZen did not say, so the session is not treated as live. */
  heartbeatFresh?: boolean;
}

export function isWorkingNow(session: TrackedSession): boolean {
  return !session.endedAt && session.heartbeatFresh === true;
}

/** A YYYY-MM-DD calendar date moved by whole days. Calendar arithmetic only, with no timezone involved. */
export function shiftDateInput(input: string, days: number): string {
  const [year, month, day] = input.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}
