import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getWorkingDays } from "../api/getWorkingDays";
import { updateWorkingDays } from "../api/updateWorkingDays";

export function useWorkingDays() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["organization", "working-days"],
    queryFn: getWorkingDays,
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  const mutation = useMutation({
    mutationFn: (days: string[]) => updateWorkingDays(days),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["organization", "working-days"],
      });
    },
  });

  return {
    days: query.data ?? [],
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
    save: mutation.mutateAsync,
    isSaving: mutation.isPending,
    saveError: mutation.error,
    resetSave: mutation.reset,
  };
}
