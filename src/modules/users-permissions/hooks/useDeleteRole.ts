import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteRole } from "../services/role.service";

export function useDeleteRole() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (roleId: string) => deleteRole(roleId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["roles"] });
    },
  });

  return {
    remove: mutation.mutateAsync,
    isDeleting: mutation.isPending,
    deleteError: mutation.error,
    resetDelete: mutation.reset,
  };
}
