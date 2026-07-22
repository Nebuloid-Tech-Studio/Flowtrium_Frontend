import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateProjectDefaults } from "@/services/project-defaults.service";
import type { ProjectDefaults } from "@/types/project-defaults";

export function useUpdateProjectDefaults() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (
      data: Partial<
        Pick<
          ProjectDefaults,
          | "defaultPriority"
          | "defaultVisibility"
          | "allowMemberInvite"
          | "allowFileSharing"
          | "autoAssignProjectManager"
          | "inheritApprovalWorkflow"
          | "inheritWorkingSchedule"
          | "inheritProjectStatuses"
        >
      > & {
        defaultProjectManagerId?: number | null;
        defaultDepartmentId?: number | null;
      },
    ) => updateProjectDefaults(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project-defaults"] });
    },
  });

  return {
    save: mutation.mutateAsync,
    isSaving: mutation.isPending,
    error: mutation.error,
    reset: mutation.reset,
  };
}
