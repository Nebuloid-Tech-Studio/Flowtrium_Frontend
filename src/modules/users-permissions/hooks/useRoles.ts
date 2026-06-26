import { useQuery } from "@tanstack/react-query";
import { getRoles } from "../services/role.service";

export function useRoles() {
  const query = useQuery({
    queryKey: ["roles"],
    queryFn: getRoles,
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  return {
    roles: query.data?.roles ?? [],
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}
