"use client";

import { useQuery } from "@tanstack/react-query";
import { getApprovalObligations } from "@/services/approvals.service";

export const APPROVAL_OBLIGATIONS_KEY = ["approval-obligations"] as const;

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
    retry: 1,
  });
}
