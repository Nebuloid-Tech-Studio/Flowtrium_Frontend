"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import {
  type ApprovalFilters,
  DEFAULT_FILTERS,
  approvalsQueryOptions,
  changeFilters,
  clampPage,
  dateRangeProblem,
  selectCard,
} from "@/lib/approvals-view";
import { getApprovals } from "@/services/approvals.service";
import type { ApprovalCard, ApprovalsListResponse } from "@/types/deliverable";

const SEARCH_DELAY_MS = 400;

async function fetchList(
  params: Parameters<typeof getApprovals>[0],
  signal: AbortSignal,
): Promise<ApprovalsListResponse> {
  const res = await getApprovals(params, signal);
  if (!res.data) throw new Error("Unable to load approvals.");
  return res.data;
}

export function useApprovals(limit: number) {
  const [filters, setFilters] = useState<ApprovalFilters>(DEFAULT_FILTERS);
  const [searchInput, setSearchInput] = useState("");
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stopSearchTimer = () => {
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = null;
  };
  useEffect(
    () => () => {
      if (searchTimer.current) clearTimeout(searchTimer.current);
    },
    [],
  );

  const rangeProblem = dateRangeProblem(filters);
  const query = useQuery({
    ...approvalsQueryOptions(filters, limit, fetchList),
    enabled: !rangeProblem,
    placeholderData: keepPreviousData,
    // Coming back from a decision, or to the tab, shows current records and counts.
    refetchOnMount: "always",
    refetchOnWindowFocus: "always",
  });

  const totalPages = query.data?.pagination.totalPages;
  useEffect(() => {
    if (query.isPlaceholderData || totalPages === undefined) return;
    setFilters((current) => {
      const page = clampPage(current.page, totalPages);
      return page === current.page ? current : { ...current, page };
    });
  }, [totalPages, query.isPlaceholderData]);

  return {
    filters,
    searchInput,
    rangeProblem,
    data: query.data,
    /** The rows on screen would belong to other filters, so show that they are loading. */
    loading: query.isPending || query.isPlaceholderData,
    error: query.isError
      ? (query.error as { message?: string })?.message || "Unable to load approvals."
      : null,
    retry: () => void query.refetch(),
    change: (change: Parameters<typeof changeFilters>[1]) =>
      setFilters((current) => changeFilters(current, change)),
    search: (value: string) => {
      setSearchInput(value);
      stopSearchTimer();
      searchTimer.current = setTimeout(
        () => setFilters((current) => changeFilters(current, { search: value.trim() })),
        SEARCH_DELAY_MS,
      );
    },
    chooseCard: (card: ApprovalCard) => {
      stopSearchTimer();
      setSearchInput("");
      setFilters((current) => selectCard(current, card));
    },
    clear: () => {
      stopSearchTimer();
      setSearchInput("");
      setFilters(DEFAULT_FILTERS);
    },
    goToPage: (page: number) => setFilters((current) => ({ ...current, page })),
  };
}
