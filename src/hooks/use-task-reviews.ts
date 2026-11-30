"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getTaskReviews } from "@/services/approvals.service";

/** One page of the task reviews this viewer may decide, most urgent first. */
export function useTaskReviews(page: number, limit: number) {
  return useQuery({
    queryKey: ["task-reviews", page, limit],
    queryFn: () => getTaskReviews(page, limit),
    placeholderData: keepPreviousData,
    staleTime: 15_000,
  });
}
