import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createOrganization } from "../api/createOrganization";
import { getOrganization } from "../api/getOrganization";
import { updateOrganization } from "../api/updateOrganization";
import type { OrganizationSettings } from "../types/organization.types";

export function useOrganization() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["organization"],
    queryFn: getOrganization,
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  const mutation = useMutation({
    mutationFn: async (data: OrganizationSettings) => {
      if (query.data) {
        return updateOrganization(data);
      }
      return createOrganization(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organization"] });
    },
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
    save: mutation.mutateAsync,
    isSaving: mutation.isPending,
    saveError: mutation.error,
    resetSave: mutation.reset,
  };
}
