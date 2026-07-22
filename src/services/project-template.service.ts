"use client";

import type { ApiResponse } from "@/lib/api";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";
import type {
  ProjectTemplate,
  ProjectTemplateDetail,
  ProjectTemplatesResponse,
  CreateTemplatePayload,
  UpdateTemplatePayload,
  DepartmentOption,
  RoleOption,
} from "@/types/project-template";

export async function getProjectTemplates(params?: {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  status?: string;
}): Promise<ApiResponse<ProjectTemplatesResponse>> {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set("page", String(params.page));
  if (params?.limit) searchParams.set("limit", String(params.limit));
  if (params?.search) searchParams.set("search", params.search);
  if (params?.category) searchParams.set("category", params.category);
  if (params?.status) searchParams.set("status", params.status);
  const qs = searchParams.toString();
  const url = `${BASE_URL}/project-templates${qs ? `?${qs}` : ""}`;
  const res = await fetch(url, { headers: getAuthHeaders() });
  const json: ApiResponse<ProjectTemplatesResponse> = await res.json();
  if (!res.ok) throw { ...json, status: res.status };
  return json;
}

export async function getProjectTemplateById(
  id: string,
): Promise<ApiResponse<ProjectTemplateDetail>> {
  const res = await fetch(`${BASE_URL}/project-templates/${id}`, {
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<ProjectTemplateDetail> = await res.json();
  if (!res.ok) throw { ...json, status: res.status };
  return json;
}

export async function getProjectTemplateOptions(): Promise<
  ApiResponse<{ id: string; name: string }[]>
> {
  const res = await fetch(`${BASE_URL}/project-templates/options`, {
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<{ id: string; name: string }[]> = await res.json();
  if (!res.ok) throw { ...json, status: res.status };
  return json;
}

export async function createProjectTemplate(
  data: CreateTemplatePayload,
): Promise<ApiResponse<ProjectTemplateDetail>> {
  const res = await fetch(`${BASE_URL}/project-templates`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  const json: ApiResponse<ProjectTemplateDetail> = await res.json();
  if (!res.ok) throw { ...json, status: res.status };
  return json;
}

export async function updateProjectTemplate(
  id: string,
  data: UpdateTemplatePayload,
): Promise<ApiResponse<ProjectTemplateDetail>> {
  const res = await fetch(`${BASE_URL}/project-templates/${id}`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  const json: ApiResponse<ProjectTemplateDetail> = await res.json();
  if (!res.ok) throw { ...json, status: res.status };
  return json;
}

export async function deleteProjectTemplate(
  id: string,
): Promise<ApiResponse<null>> {
  const res = await fetch(`${BASE_URL}/project-templates/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<null> = await res.json();
  if (!res.ok) throw { ...json, status: res.status };
  return json;
}

export async function getDepartmentOptionsForTemplates(): Promise<
  ApiResponse<DepartmentOption[]>
> {
  const res = await fetch(`${BASE_URL}/departments/options`, {
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<DepartmentOption[]> = await res.json();
  if (!res.ok) throw { ...json, status: res.status };
  return json;
}

export async function getRoleOptions(): Promise<ApiResponse<RoleOption[]>> {
  const res = await fetch(`${BASE_URL}/roles`, {
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<RoleOption[]> = await res.json();
  if (!res.ok) throw { ...json, status: res.status };
  return json;
}
