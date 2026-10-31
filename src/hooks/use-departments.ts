"use client";

import { useRefreshOnReturn } from "@/hooks/use-refresh-on-return";
import { useCallback, useEffect, useState } from "react";
import { getDepartments } from "@/services/department.service";
import type { Department } from "@/types/department";

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debouncedValue;
}

export function useDepartments(initialLimit = 10) {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [limit] = useState(initialLimit);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const debouncedSearch = useDebounce(search, 500);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getDepartments({
        page,
        limit,
        search: debouncedSearch || undefined,
        status: statusFilter || undefined,
      });
      if (res.data) {
        setDepartments(res.data.departments);
        setTotal(res.data.meta.total);
        setTotalPages(res.data.meta.totalPages);
      }
    } catch (err: unknown) {
      console.error("Failed to fetch departments:", err);
      const apiErr = err as { message?: string; status?: number };
      if (apiErr?.status === 403) {
        setError("ACCESS_DENIED");
      } else {
        setError(apiErr?.message || "Unable to load departments.");
      }
    } finally {
      setLoading(false);
    }
  }, [page, limit, debouncedSearch, statusFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Show changes made meanwhile when the person comes back to the page.
  useRefreshOnReturn(fetchData);

  const totalDepartments = total;
  const totalEmployees = departments.reduce(
    (sum, d) => sum + d.stats.employees,
    0,
  );
  const totalHeads = departments.filter((d) => d.headOfDepartment !== null).length;
  const totalActiveProjects = departments.reduce(
    (sum, d) => sum + d.stats.activeProjects,
    0,
  );
  const avgPerformance =
    departments.length > 0
      ? Math.round(
          departments.reduce((sum, d) => sum + d.stats.performance, 0) /
            departments.length,
        )
      : 0;

  return {
    departments,
    loading,
    error,
    page,
    setPage: (p: number) => {
      setPage(p);
    },
    total,
    totalPages,
    search,
    setSearch: (s: string) => {
      setSearch(s);
      setPage(1);
    },
    statusFilter,
    setStatusFilter: (s: string) => {
      setStatusFilter(s);
      setPage(1);
    },
    totalDepartments,
    totalEmployees,
    totalHeads,
    totalActiveProjects,
    avgPerformance,
    refetch: fetchData,
  };
}
