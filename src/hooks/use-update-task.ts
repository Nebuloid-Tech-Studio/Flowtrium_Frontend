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
    onSuccess: (_data, { taskId }) => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      // A change of assignee changes who may act on the task and its designs (Create Revision Subtask, review
      // actions), so the task's own detail, review and design views are refreshed too. Only this task's queries.
      queryClient.invalidateQueries({ queryKey: ["task", taskId] });
      queryClient.invalidateQueries({ queryKey: ["task-review", taskId] });
      queryClient.invalidateQueries({ queryKey: ["design-deliverables", taskId] });
      queryClient.invalidateQueries({ queryKey: ["subtask"] });
    },
  });

  return {
    update: mutation.mutateAsync,
    isUpdating: mutation.isPending,
    error: mutation.error,
    reset: mutation.reset,
  };
}
