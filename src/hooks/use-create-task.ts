import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createTask } from "@/services/task.service";
import type { CreateTaskPayload } from "@/types/task";

interface CreateTaskArgs {
  projectId: string;
  payload: CreateTaskPayload;
}

export function useCreateTask() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({ projectId, payload }: CreateTaskArgs) =>
      createTask(projectId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });

  return {
    create: mutation.mutateAsync,
    isCreating: mutation.isPending,
    error: mutation.error,
    reset: mutation.reset,
  };
}
