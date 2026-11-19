"use client";

import { useQuery } from "@tanstack/react-query";
import { getMyWorkzenCorrections } from "@/services/workzen-correction.service";
import { WorkzenRequestError } from "@/types/workzen-correction";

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

export function useMyWorkzenCorrections(params: {
  page?: number;
  limit?: number;
  status?: string;
  from?: string;
  to?: string;
}) {
  return useQuery({
    queryKey: ["workzen-my-corrections", params],
    queryFn: () => getMyWorkzenCorrections(params),
    staleTime: 60_000,
    retry: retryTransient,
  });
}
