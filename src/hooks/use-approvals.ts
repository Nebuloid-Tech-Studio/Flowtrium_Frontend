"use client";

import { useRefreshOnReturn } from "@/hooks/use-refresh-on-return";
import { useCallback, useEffect, useState } from "react";
import { getApprovals } from "@/services/approvals.service";
import type {
  ApprovalListItem,
  ApprovalsSummary,
  DeliverableApprovalState,
} from "@/types/deliverable";

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debouncedValue;
}

const EMPTY_SUMMARY: ApprovalsSummary = {
  pendingReview: 0,
  dueToday: 0,
  overdue: 0,
  approved: 0,
  rejected: 0,
  total: 0,
};

export function useApprovals(limit = 20) {
  const [items, setItems] = useState<ApprovalListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | DeliverableApprovalState
  >("ALL");
  const [summary, setSummary] = useState<ApprovalsSummary>(EMPTY_SUMMARY);
  const [statusCounts, setStatusCounts] = useState<Record<string, number>>({});

  const debouncedSearch = useDebounce(search, 500);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getApprovals({
        page,
        limit,
        status: statusFilter,
        search: debouncedSearch,
        deliveryType: "DESIGN",
      });
      setItems(res.data?.items || []);
      setTotalPages(res.data?.pagination?.totalPages || 0);
      setTotal(res.data?.pagination?.total || 0);
      setSummary(res.data?.summary || EMPTY_SUMMARY);
      setStatusCounts(res.data?.statusCounts || {});
    } catch (err: unknown) {
      console.error("Failed to fetch approvals:", err);
      const apiErr = err as { message?: string };
      setError(apiErr?.message || "Unable to load approvals.");
    } finally {
      setLoading(false);
    }
  }, [page, limit, statusFilter, debouncedSearch]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Show changes made meanwhile when the person comes back to the page.
  useRefreshOnReturn(fetchData);

  return {
    items,
    allItems: items,
    loading,
    error,
    page,
    setPage,
    totalPages,
    total,
    search,
    setSearch: (v: string) => {
      setSearch(v);
      setPage(1);
    },
    statusFilter,
    setStatusFilter: (v: "ALL" | DeliverableApprovalState) => {
      setStatusFilter(v);
      setPage(1);
    },
    summary,
    statusCounts,
    refetch: fetchData,
  };
}
