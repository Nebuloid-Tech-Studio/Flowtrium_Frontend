import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateApprovalWorkflow } from "@/services/approval-workflow.service";
import type { ApprovalWorkflow } from "@/types/approval-workflow";

export function useUpdateApprovalWorkflow() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (
      data: Partial<
        Pick<
          ApprovalWorkflow,
          | "approvalRequiredBeforeCompletion"
          | "multiLevelApproval"
          | "autoNotifyManager"
          | "autoNotifyAdmin"
        >
      >,
    ) => updateApprovalWorkflow(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["approval-workflow"] });
    },
  });

  return {
    save: mutation.mutateAsync,
    isSaving: mutation.isPending,
    error: mutation.error,
    reset: mutation.reset,
  };
}
