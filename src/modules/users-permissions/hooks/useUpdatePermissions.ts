import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { updatePermissions } from "../services/role.service";
import type { UpdatePermissionsPayload } from "../types/permission";

export function useUpdatePermissions(roleId: string | null) {
  const queryClient = useQueryClient();
  const [saveSuccess, setSaveSuccess] = useState(false);

  const mutation = useMutation({
    mutationFn: (payload: UpdatePermissionsPayload) =>
      updatePermissions(roleId as string, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["role-permissions", roleId] });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    },
  });

  return {
    save: mutation.mutateAsync,
    isSaving: mutation.isPending,
    saveError: mutation.error,
    saveSuccess,
    resetSave: mutation.reset,
  };
}
