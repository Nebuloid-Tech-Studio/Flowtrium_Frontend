import { useQuery } from "@tanstack/react-query";
import { getRolePermissions } from "../services/role.service";

export function useRolePermissions(roleId: string | null) {
  const query = useQuery({
    queryKey: ["role-permissions", roleId],
    queryFn: () => getRolePermissions(roleId as string),
    enabled: !!roleId,
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  return {
    role: query.data?.role ?? null,
    modules: query.data?.modules ?? [],
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}
