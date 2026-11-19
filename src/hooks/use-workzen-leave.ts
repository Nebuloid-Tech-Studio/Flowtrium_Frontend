"use client";

import { useQuery } from "@tanstack/react-query";
import { getMyWorkzenLeave } from "@/services/workzen-leave.service";
import { WorkzenRequestError } from "@/types/workzen-leave";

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

export function useMyWorkzenLeave(params: {
  page?: number;
  limit?: number;
  status?: string;
  leaveTypeId?: string;
  from?: string;
  to?: string;
}) {
  return useQuery({
    queryKey: ["workzen-my-leave", params],
    queryFn: () => getMyWorkzenLeave(params),
    staleTime: 60_000,
    retry: retryTransient,
  });
}
