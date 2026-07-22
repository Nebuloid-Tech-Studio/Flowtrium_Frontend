import { useQuery } from "@tanstack/react-query";
import { getApprovalWorkflow } from "@/services/approval-workflow.service";

export function useApprovalWorkflow() {
  const query = useQuery({
    queryKey: ["approval-workflow"],
    queryFn: getApprovalWorkflow,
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
