"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import type { ApiResponse } from "@/lib/api";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";

export interface CurrentUser {
  id: number;
  name: string;
  firstName: string | null;
  lastName: string | null;
  email: string;
  avatar: string | null;
  designation: string | null;
  role: string | { id: number; name: string; description: string };
  department: { id: string; name: string } | null;
  organization?: { companyName: string | null; logoUrl: string | null } | null;
}

function getRoleLabel(
  role: string | { id: number; name: string; description: string },
): string {
  if (typeof role === "object" && role.name) return role.name;
  if (typeof role === "string") return role;
  return "";
}

async function fetchCurrentUser(): Promise<CurrentUser> {
  const res = await fetch(`${BASE_URL}/auth/me`, {
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<CurrentUser> = await res.json();
  if (!res.ok) throw json;
  if (!json.data) throw new Error("User data not found");
  return json.data;
}

export function useCurrentUser() {
  const [isClient, setIsClient] = React.useState(false);

  React.useEffect(() => {
    setIsClient(true);
  }, []);

  const query = useQuery({
    queryKey: ["currentUser"],
    queryFn: fetchCurrentUser,
    retry: 1,
    staleTime: 5 * 60 * 1000,
    enabled: isClient && !!getAuthHeaders().Authorization,
  });

  const user = query.data ?? null;

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n: string) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "??";

  const roleLabel = user?.role ? getRoleLabel(user.role) : "";

  return {
    user,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
    initials,
    roleLabel,
  };
}