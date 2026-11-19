"use client";

import { useQuery } from "@tanstack/react-query";
import { getMyWorkzenHolidays } from "@/services/workzen-holiday.service";
import { WorkzenRequestError } from "@/types/workzen-holiday";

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

export function useMyWorkzenHolidays(params: { from: string; to: string }) {
  return useQuery({
    queryKey: ["workzen-my-holidays", params],
    queryFn: () => getMyWorkzenHolidays(params),
    enabled: !!params.from && !!params.to,
    staleTime: 5 * 60_000,
    retry: retryTransient,
  });
}
