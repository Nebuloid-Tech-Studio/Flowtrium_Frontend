import type { ApiResponse } from "@/lib/api";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";
import type { UserProfile } from "../types/profile.types";

interface BackendProfile {
  id: number;
  name: string;
  email: string;
  phoneNumber: string | null;
  avatar?: string | null;
  designation?: string | null;
  skills?: string[];
  role?: string | { id: number; name: string; description: string };
  createdAt: string;
}

function getRoleString(role: string | { id: number; name: string; description: string } | undefined): string {
  if (!role) return "";
  return typeof role === "object" ? role.name : role;
}

export async function getProfile(): Promise<UserProfile> {
  const res = await fetch(`${BASE_URL}/auth/me`, {
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<BackendProfile> = await res.json();
  if (!res.ok) throw json;
  if (!json.data) throw new Error("Profile data not found");
  return {
    id: json.data.id,
    fullName: json.data.name,
    email: json.data.email,
    phone: json.data.phoneNumber || undefined,
    role: getRoleString(json.data.role),
    avatar: json.data.avatar ?? null,
    designation: json.data.designation,
    skills: json.data.skills ?? [],
    createdAt: json.data.createdAt,
  };
}

export async function updateProfile(data: {
  fullName?: string;
  email?: string;
  phone?: string;
}): Promise<UserProfile> {
  // The server saves profile changes at PUT /auth/profile.
  const res = await fetch(`${BASE_URL}/auth/profile`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify({
      name: data.fullName,
      email: data.email,
      phoneNumber: data.phone,
    }),
  });
  const json: ApiResponse<BackendProfile> = await res.json();
  if (!res.ok) throw json;
  if (!json.data) throw new Error("Profile data not found");
  return {
    id: json.data.id,
    fullName: json.data.name,
    email: json.data.email,
    phone: json.data.phoneNumber || undefined,
    role: getRoleString(json.data.role),
    avatar: json.data.avatar ?? null,
    designation: json.data.designation,
    skills: json.data.skills ?? [],
    createdAt: json.data.createdAt,
  };
}
