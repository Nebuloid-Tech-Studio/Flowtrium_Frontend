import { useQuery } from "@tanstack/react-query";
import { getProjectDefaults } from "@/services/project-defaults.service";

export function useProjectDefaults() {
  const query = useQuery({
    queryKey: ["project-defaults"],
    queryFn: getProjectDefaults,
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}
