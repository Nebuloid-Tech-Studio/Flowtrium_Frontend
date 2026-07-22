"use client";

import type { ApiResponse } from "@/lib/api";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";
import type {
  ProjectStatus,
  ProjectStatusOption,
  UpdateStatusPayload,
  ReorderStatusPayload,
} from "@/types/project-status";

export async function getProjectStatuses(params?: {
  search?: string;
  includeArchived?: boolean;
}): Promise<ApiResponse<ProjectStatus[]>> {
  const searchParams = new URLSearchParams();
  if (params?.search) searchParams.set("search", params.search);
  if (params?.includeArchived) searchParams.set("includeArchived", "true");
  const qs = searchParams.toString();
  const url = `${BASE_URL}/project-statuses${qs ? `?${qs}` : ""}`;
  const res = await fetch(url, { headers: getAuthHeaders() });
  const json: ApiResponse<ProjectStatus[]> = await res.json();
  if (!res.ok) throw { ...json, status: res.status };
  return json;
}

export async function getProjectStatusById(
  id: string,
): Promise<ApiResponse<ProjectStatus>> {
  const res = await fetch(`${BASE_URL}/project-statuses/${id}`, {
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<ProjectStatus> = await res.json();
  if (!res.ok) throw { ...json, status: res.status };
  return json;
}

export async function getProjectStatusOptions(): Promise<
  ApiResponse<ProjectStatusOption[]>
> {
  const res = await fetch(`${BASE_URL}/project-statuses/options`, {
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<ProjectStatusOption[]> = await res.json();
  if (!res.ok) throw { ...json, status: res.status };
  return json;
}

export async function updateProjectStatus(
  id: string,
  data: UpdateStatusPayload,
): Promise<ApiResponse<ProjectStatus>> {
  const res = await fetch(`${BASE_URL}/project-statuses/${id}`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  const json: ApiResponse<ProjectStatus> = await res.json();
  if (!res.ok) throw { ...json, status: res.status };
  return json;
}

export async function reorderProjectStatuses(
  data: ReorderStatusPayload,
): Promise<ApiResponse<null>> {
  const res = await fetch(`${BASE_URL}/project-statuses/reorder`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  const json: ApiResponse<null> = await res.json();
  if (!res.ok) throw { ...json, status: res.status };
  return json;
}
