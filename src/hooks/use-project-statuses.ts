"use client";

import { useCallback, useEffect, useState } from "react";
import { getProjectStatuses } from "@/services/project-status.service";
import type { ProjectStatus } from "@/types/project-status";

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debouncedValue;
}

export function useProjectStatuses() {
  const [statuses, setStatuses] = useState<ProjectStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [includeArchived, setIncludeArchived] = useState(false);

  const debouncedSearch = useDebounce(search, 500);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getProjectStatuses({
        search: debouncedSearch || undefined,
        includeArchived,
      });
      if (res.data) {
        setStatuses(res.data);
      }
    } catch (err: unknown) {
      console.error("Failed to fetch project statuses:", err);
      const apiErr = err as { message?: string; status?: number };
      if (apiErr?.status === 403) {
        setError("ACCESS_DENIED");
      } else {
        setError(apiErr?.message || "Unable to load project statuses.");
      }
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, includeArchived]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    statuses,
    setStatuses,
    loading,
    error,
    search,
    setSearch: (s: string) => {
      setSearch(s);
    },
    includeArchived,
    setIncludeArchived,
    refetch: fetchData,
  };
}
