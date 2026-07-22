"use client";

import { useCallback, useEffect, useState } from "react";
import { getProjectTemplates } from "@/services/project-template.service";
import type { ProjectTemplate } from "@/types/project-template";

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debouncedValue;
}

export function useProjectTemplates(initialLimit = 10) {
  const [templates, setTemplates] = useState<ProjectTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [limit] = useState(initialLimit);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const debouncedSearch = useDebounce(search, 500);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getProjectTemplates({
        page,
        limit,
        search: debouncedSearch || undefined,
        category: categoryFilter || undefined,
        status: statusFilter || undefined,
      });
      if (res.data) {
        setTemplates(res.data.data);
        setTotal(res.data.meta.total);
        setTotalPages(res.data.meta.totalPages);
      }
    } catch (err: unknown) {
      console.error("Failed to fetch project templates:", err);
      const apiErr = err as { message?: string; status?: number };
      if (apiErr?.status === 403) {
        setError("ACCESS_DENIED");
      } else {
        setError(apiErr?.message || "Unable to load project templates.");
      }
    } finally {
      setLoading(false);
    }
  }, [page, limit, debouncedSearch, categoryFilter, statusFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    templates,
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
    categoryFilter,
    setCategoryFilter: (s: string) => {
      setCategoryFilter(s);
      setPage(1);
    },
    statusFilter,
    setStatusFilter: (s: string) => {
      setStatusFilter(s);
      setPage(1);
    },
    refetch: fetchData,
  };
}
