import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateTask } from "@/services/task.service";
import type { UpdateTaskPayload } from "@/types/task";

interface UpdateTaskArgs {
  taskId: string;
  payload: UpdateTaskPayload;
}

export function useUpdateTask() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({ taskId, payload }: UpdateTaskArgs) =>
      updateTask(taskId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });

  return {
    update: mutation.mutateAsync,
    isUpdating: mutation.isPending,
    error: mutation.error,
    reset: mutation.reset,
  };
}
