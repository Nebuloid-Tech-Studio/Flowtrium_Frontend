import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createRole } from "../services/role.service";
import type { CreateRolePayload } from "../types/role";

export function useCreateRole() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (payload: CreateRolePayload) => createRole(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["roles"] });
    },
  });

  return {
    create: mutation.mutateAsync,
    isCreating: mutation.isPending,
    createError: mutation.error,
    resetCreate: mutation.reset,
  };
}
