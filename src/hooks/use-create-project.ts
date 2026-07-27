import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createProject } from "@/services/project-create.service";
import type { ProjectCreatePayload } from "@/types/project-create";

export function useCreateProject() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (data: ProjectCreatePayload) => createProject(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
  });

  return {
    create: mutation.mutateAsync,
    isCreating: mutation.isPending,
    error: mutation.error,
    reset: mutation.reset,
  };
}
