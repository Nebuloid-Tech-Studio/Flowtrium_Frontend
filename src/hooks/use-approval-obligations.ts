"use client";

import { useQuery } from "@tanstack/react-query";
import { getApprovalObligations } from "@/services/approvals.service";

export const APPROVAL_OBLIGATIONS_KEY = ["approval-obligations"] as const;

/**
 * Freshness bound for an open page that nothing else refreshes. The server clears its own copy after every write, and the
 * sidebar asks again as soon as a new notification arrives (about 10 seconds), so this fallback only covers changes made
 * without a notification. Inactive tabs do not poll (React Query pauses background refetching by default).
 */
export const APPROVAL_OBLIGATIONS_FALLBACK_MS = 60_000;

/**
 * What this viewer must decide now. One shared query: the sidebar, the Tasks page and the project pages read the same
 * answer. A short stale time keeps repeat visits from re-asking; decisions clear it at once.
 */
export function useApprovalObligations(enabled = true) {
  return useQuery({
    queryKey: APPROVAL_OBLIGATIONS_KEY,
    queryFn: getApprovalObligations,
    enabled,
    staleTime: 15_000,
    refetchInterval: APPROVAL_OBLIGATIONS_FALLBACK_MS,
    retry: 1,
  });
}
