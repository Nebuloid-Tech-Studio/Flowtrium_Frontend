"use client";

import { useQuery } from "@tanstack/react-query";
import {
  getMyWorkzenAttendance,
  getOrgWorkzenEmployees,
  getOrgWorkzenSessions,
  getOrgWorkzenSummary,
  type WorkzenRangeParams,
} from "@/services/workzen-attendance.service";
import { WorkzenRequestError } from "@/types/workzen-attendance";

/** Known WorkZen states (not connected, not mapped, ...) are final answers, so they are not retried. */
function retryTransient(failureCount: number, error: unknown) {
  if (
    error instanceof WorkzenRequestError &&
    error.code !== "network" &&
    error.code !== "provider_unavailable"
  ) {
    return false;
  }
  return failureCount < 1;
}

export function useOrgWorkzenSessions(
  enabled: boolean,
  params: WorkzenRangeParams,
) {
  return useQuery({
    queryKey: ["workzen-org-sessions", params],
    queryFn: () => getOrgWorkzenSessions(params),
    enabled: enabled && !!params.from && !!params.to,
    staleTime: 60_000,
    retry: retryTransient,
  });
}

export function useOrgWorkzenSummary(
  enabled: boolean,
  params: Pick<WorkzenRangeParams, "from" | "to" | "externalEmployeeId"> & {
    period: "daily" | "monthly";
  },
) {
  return useQuery({
    queryKey: ["workzen-org-summary", params],
    queryFn: () => getOrgWorkzenSummary(params),
    enabled: enabled && !!params.from && !!params.to,
    staleTime: 60_000,
    retry: retryTransient,
  });
}

export function useOrgWorkzenEmployees(enabled: boolean) {
  return useQuery({
    queryKey: ["workzen-org-employees"],
    queryFn: () => getOrgWorkzenEmployees(),
    enabled,
    staleTime: 5 * 60_000,
    retry: retryTransient,
  });
}

export function useMyWorkzenAttendance(
  enabled: boolean,
  params: {
    from: string;
    to: string;
    page: number;
    limit: number;
    period?: "daily" | "monthly";
  },
) {
  return useQuery({
    queryKey: ["workzen-my-attendance", params],
    queryFn: () => getMyWorkzenAttendance(params),
    enabled: enabled && !!params.from && !!params.to,
    staleTime: 60_000,
    retry: retryTransient,
  });
}
