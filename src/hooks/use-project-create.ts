import { useQuery } from "@tanstack/react-query";
import { getProjectCreateData } from "@/services/project-create.service";

export function useProjectCreate() {
  const query = useQuery({
    queryKey: ["projects", "create"],
    queryFn: getProjectCreateData,
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  return {
    data: query.data?.data ?? null,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}
