"use client";

import { useQuery } from "@tanstack/react-query";
import { getOrgWorkzenIdle, getOrgWorkzenSessions } from "@/services/workzen-attendance.service";
import { WorkzenRequestError } from "@/types/workzen-attendance";

// UNTESTED. Data for the Activity Tracking section. Both reads go through Flowtrium's existing WorkZen routes; no new
// backend aggregation. Query keys start with "workzen-" so the shared refresh logic can invalidate them.

const REFRESH_MS = 30_000;

/** Known WorkZen states (not connected, not mapped, ...) are final answers, so they are not retried. */
function retryTransient(failureCount: number, error: unknown) {
  if (error instanceof WorkzenRequestError && error.code !== "network" && error.code !== "provider_unavailable") {
    return false;
  }
  return failureCount < 1;
}

/**
 * Today's sessions for every mapped employee. A session with no end time means the person is clocked in right now,
 * and its status says whether they are working or on a break.
 */
export function useTrackingSessions(date: string) {
  return useQuery({
    queryKey: ["workzen-tracking-sessions", date],
    queryFn: () => getOrgWorkzenSessions({ from: date, to: date, limit: 100 }),
    refetchInterval: REFRESH_MS,
    staleTime: 15_000,
    retry: retryTransient,
  });
}

/** Today's idle time for every mapped employee (Tracking-only route). */
export function useTrackingIdle(date: string) {
  return useQuery({
    queryKey: ["workzen-tracking-idle", date],
    queryFn: () => getOrgWorkzenIdle({ from: date, to: date }),
    refetchInterval: REFRESH_MS,
    staleTime: 15_000,
    retry: retryTransient,
  });
}
