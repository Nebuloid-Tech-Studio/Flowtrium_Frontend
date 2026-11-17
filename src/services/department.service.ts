"use client";

import type { ApiResponse } from "@/lib/api";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";
import type {
  Department,
  DepartmentDetail,
  DepartmentsResponse,
} from "@/types/department";

export async function getDepartments(params?: {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}): Promise<ApiResponse<DepartmentsResponse>> {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set("page", String(params.page));
  if (params?.limit) searchParams.set("limit", String(params.limit));
  if (params?.search) searchParams.set("search", params.search);
  if (params?.status) searchParams.set("status", params.status);
  const qs = searchParams.toString();
  const url = `${BASE_URL}/departments${qs ? `?${qs}` : ""}`;
  const res = await fetch(url, { headers: getAuthHeaders() });
  const json: ApiResponse<DepartmentsResponse> = await res.json();
  if (!res.ok) throw { ...json, status: res.status };
  return json;
}

export async function getDepartmentOptions(): Promise<
  ApiResponse<{ id: number; name: string; code: string }[]>
> {
  const res = await fetch(`${BASE_URL}/departments/options`, {
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<{ id: number; name: string; code: string }[]> =
    await res.json();
  if (!res.ok) throw { ...json, status: res.status };
  return json;
}

export async function getDepartmentById(
  id: number,
): Promise<ApiResponse<DepartmentDetail>> {
  const res = await fetch(`${BASE_URL}/departments/${id}`, {
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<DepartmentDetail> = await res.json();
  if (!res.ok) throw { ...json, status: res.status };
  return json;
}

export async function getDepartmentHeadCandidates(
  departmentId?: number | null,
): Promise<
  ApiResponse<{ id: number; name: string; email: string; designation: string | null }[]>
> {
  const params = departmentId ? `?departmentId=${departmentId}` : "";
  const res = await fetch(`${BASE_URL}/departments/head-candidates${params}`, {
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<
    { id: number; name: string; email: string; designation: string | null }[]
  > = await res.json();
  if (!res.ok) throw { ...json, status: res.status };
  return json;
}

export async function getAvailableUsers(): Promise<
  ApiResponse<{ id: number; name: string; email: string; designation: string | null }[]>
> {
  const res = await fetch(`${BASE_URL}/departments/available-users`, {
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<
    { id: number; name: string; email: string; designation: string | null }[]
  > = await res.json();
  if (!res.ok) throw { ...json, status: res.status };
  return json;
}

export async function createDepartment(data: {
  name: string;
  code?: string;
  description?: string;
  headOfDepartmentId?: number | null;
  parentDepartmentId?: number | null;
  status?: string;
  designations?: string[];
}): Promise<ApiResponse<Department>> {
  const res = await fetch(`${BASE_URL}/departments`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  const json: ApiResponse<Department> = await res.json();
  if (!res.ok) throw { ...json, status: res.status };
  return json;
}

export async function updateDepartment(
  id: number,
  data: {
    name?: string;
    code?: string;
    description?: string | null;
    headOfDepartmentId?: number | null;
    parentDepartmentId?: number | null;
    status?: string;
    designations?: string[];
  },
): Promise<ApiResponse<Department>> {
  const res = await fetch(`${BASE_URL}/departments/${id}`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  const json: ApiResponse<Department> = await res.json();
  if (!res.ok) throw { ...json, status: res.status };
  return json;
}

export async function deleteDepartment(
  id: number,
): Promise<ApiResponse<null>> {
  const res = await fetch(`${BASE_URL}/departments/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<null> = await res.json();
  if (!res.ok) throw { ...json, status: res.status };
  return json;
}
