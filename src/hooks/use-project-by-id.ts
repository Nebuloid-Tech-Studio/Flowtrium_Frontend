import { useQuery } from "@tanstack/react-query";
import { getProjectById } from "@/services/project.service";

export function useProjectById(projectId: string | null) {
  const query = useQuery({
    queryKey: ["projects", projectId],
    queryFn: () => getProjectById(projectId!),
    enabled: !!projectId,
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  return {
    data: query.data?.data ?? null,
    isLoading: query.isLoading,
    error: query.error,
  };
}
