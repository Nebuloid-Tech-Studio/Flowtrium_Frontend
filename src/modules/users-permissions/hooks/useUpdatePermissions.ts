import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updatePermissions } from "../services/role.service";
import type { UpdatePermissionsPayload } from "../types/permission";

export function useUpdatePermissions(roleId: string | null) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (payload: UpdatePermissionsPayload) =>
      updatePermissions(roleId as string, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["role-permissions", roleId] });
    },
  });

  return {
    save: mutation.mutateAsync,
    isSaving: mutation.isPending,
    saveError: mutation.error,
    resetSave: mutation.reset,
  };
}
