import type { ApiResponse } from "@/lib/api";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";
import type { DepartmentsResponse } from "@/types/department";
import type {
  CreateUserPayload,
  CreateUserResponse,
  UpdateUserPayload,
  User,
  UsersListResponse,
} from "@/types/user";

export async function getUsers(params?: {
  page?: number;
  limit?: number;
  search?: string;
  roleId?: string;
  departmentId?: string;
  status?: string;
}): Promise<ApiResponse<UsersListResponse>> {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set("page", String(params.page));
  if (params?.limit) searchParams.set("limit", String(params.limit));
  if (params?.search) searchParams.set("search", params.search);
  if (params?.roleId) searchParams.set("roleId", params.roleId);
  if (params?.departmentId)
    searchParams.set("departmentId", params.departmentId);
  if (params?.status) searchParams.set("status", params.status);
  const qs = searchParams.toString();
  const url = `${BASE_URL}/users${qs ? `?${qs}` : ""}`;
  const res = await fetch(url, { headers: getAuthHeaders() });
  const json: ApiResponse<UsersListResponse> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function createUser(
  payload: CreateUserPayload,
): Promise<ApiResponse<CreateUserResponse>> {
  const res = await fetch(`${BASE_URL}/users`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  const json: ApiResponse<CreateUserResponse> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function updateUser(
  id: number,
  payload: UpdateUserPayload,
): Promise<ApiResponse<User>> {
  const res = await fetch(`${BASE_URL}/users/${id}`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  const json: ApiResponse<User> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function deleteUser(id: number): Promise<ApiResponse<null>> {
  const res = await fetch(`${BASE_URL}/users/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<null> = await res.json();
  if (!res.ok) throw json;
  return json;
}

/** Emails the user a link to choose a new password. */
export async function sendUserPasswordReset(
  id: number,
): Promise<ApiResponse<{ email: string }>> {
  const res = await fetch(`${BASE_URL}/users/${id}/password-reset`, {
    method: "POST",
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<{ email: string }> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function getDepartments(): Promise<
  ApiResponse<DepartmentsResponse>
> {
  const res = await fetch(`${BASE_URL}/departments`, {
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<DepartmentsResponse> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export interface AssignableUser {
  id: number;
  name: string;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  avatar: string | null;
  designation: string | null;
  role?: { name: string };
}

export async function getAssignableUsers(): Promise<ApiResponse<AssignableUser[]>> {
  const res = await fetch(`${BASE_URL}/users/assignable`, { headers: getAuthHeaders() });
  const json: ApiResponse<AssignableUser[]> = await res.json();
  if (!res.ok) throw json;
  return json;
}

/** The roles the user list can be filtered by, with their ids. */
export async function getRoleOptions(): Promise<{ id: number; name: string }[]> {
  const res = await fetch(`${BASE_URL}/users/role-options`, {
    headers: getAuthHeaders(),
  });
  const json = await res.json();
  if (!res.ok) throw json;
  return (json.data?.roles ?? []) as { id: number; name: string }[];
}
