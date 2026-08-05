"use client";

import { useQuery } from "@tanstack/react-query";
import { getTaskById } from "@/services/task.service";

export function useTaskById(taskId: string | null) {
  const query = useQuery({
    queryKey: ["tasks", taskId],
    queryFn: async () => {
      if (!taskId) {
        throw new Error("Task ID is required");
      }
      return getTaskById(taskId);
    },
    enabled: !!taskId,
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  return {
    data: query.data?.data ?? null,
    isLoading: query.isLoading,
    error: query.error,
  };
}
