"use client";

import { useQuery } from "@tanstack/react-query";
import { getRoleOptions } from "@/services/user.service";

export interface RoleOption {
  id: number;
  name: string;
}

/** The roles the user list can be filtered by. Empty until loaded, or if the person isn't allowed. */
export function useRoleOptions(): RoleOption[] {
  const query = useQuery({
    queryKey: ["user-role-options"],
    queryFn: getRoleOptions,
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });
  return query.data ?? [];
}
