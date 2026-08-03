"use client";

import { useQuery } from "@tanstack/react-query";
import { getDepartmentById } from "@/services/department.service";

export function useDepartmentById(departmentId: number | null) {
  const query = useQuery({
    queryKey: ["departments", departmentId],
    queryFn: async () => {
      if (departmentId == null) {
        throw new Error("Department not selected");
      }
      return getDepartmentById(departmentId);
    },
    enabled: departmentId != null,
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  return {
    data: query.data?.data ?? null,
    isLoading: query.isLoading,
    error: query.error,
  };
}
