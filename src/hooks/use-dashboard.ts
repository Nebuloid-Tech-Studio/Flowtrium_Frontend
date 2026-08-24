"use client";

import { useCallback, useEffect, useState } from "react";
import { getDashboard } from "@/services/dashboard.service";
import type { DashboardData } from "@/types/dashboard";

export function useDashboard(refreshKey?: number) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getDashboard();
      setData(res.data ?? null);
    } catch (err: unknown) {
      console.error("Failed to fetch dashboard:", err);
      const apiErr = err as { message?: string };
      setError(apiErr?.message || "Unable to load dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refetch();
  }, [refetch, refreshKey]);

  return { data, loading, error, refetch };
}