import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getWorkingSchedule } from "../api/getWorkingSchedule";
import { updateWorkingSchedule } from "../api/updateWorkingSchedule";
import type { WorkingSchedule } from "../types/working-schedule.types";

export function useWorkingSchedule() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["organization", "working-schedule"],
    queryFn: getWorkingSchedule,
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  const mutation = useMutation({
    mutationFn: (data: WorkingSchedule) => updateWorkingSchedule(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["organization", "working-schedule"],
      });
    },
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
    save: mutation.mutateAsync,
    isSaving: mutation.isPending,
    saveError: mutation.error,
    resetSave: mutation.reset,
  };
}
