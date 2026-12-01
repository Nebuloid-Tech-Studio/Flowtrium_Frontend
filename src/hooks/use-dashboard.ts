"use client";

import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getDashboard } from "@/services/dashboard.service";
import type { DashboardData } from "@/types/dashboard";

/**
 * The dashboard's query key. Decisions, submissions and notifications invalidate it, so the approval queue and counts
 * refresh without a page reload. The page's own query client (DashboardProviders) gives it a short stale time and a
 * refresh when the window regains focus; no separate polling interval is added.
 */
export const DASHBOARD_KEY = ["dashboard"] as const;

export function useDashboard(refreshKey?: number) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: DASHBOARD_KEY,
    queryFn: async (): Promise<DashboardData | null> => (await getDashboard()).data ?? null,
    retry: 1,
  });

  // A project created on this page asks for fresh data, as it always did.
  useEffect(() => {
    if (refreshKey) void queryClient.invalidateQueries({ queryKey: DASHBOARD_KEY });
  }, [refreshKey, queryClient]);

  const apiError = query.error as { message?: string } | null;
  return {
    data: query.data ?? null,
    loading: query.isPending,
    error: query.error ? apiError?.message || "Unable to load dashboard." : null,
    refetch: () => query.refetch(),
  };
}
