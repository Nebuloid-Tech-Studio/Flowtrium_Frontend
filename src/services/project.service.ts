import type { ApiResponse } from "@/lib/api";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";
import type {
  ProjectDetail,
  ProjectSummary,
  ProjectsListResponse,
} from "@/types/project";
import type { ProjectCreatePayload } from "@/types/project-create";

export async function getProjects(params?: {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  priority?: string;
  archived?: boolean;
}): Promise<ApiResponse<ProjectsListResponse>> {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set("page", String(params.page));
  if (params?.limit) searchParams.set("limit", String(params.limit));
  if (params?.search) searchParams.set("search", params.search);
  if (params?.status) searchParams.set("status", params.status);
  if (params?.priority) searchParams.set("priority", params.priority);
  if (params?.archived) searchParams.set("archived", "true");
  const qs = searchParams.toString();
  const url = `${BASE_URL}/projects${qs ? `?${qs}` : ""}`;
  const res = await fetch(url, { headers: getAuthHeaders() });
  const json: ApiResponse<ProjectsListResponse> = await res.json();
  if (!res.ok) throw json;
  return json;
}

/** The Projects page cards, counted across every project the viewer may open. */
export async function getProjectSummary(): Promise<ApiResponse<ProjectSummary>> {
  const res = await fetch(`${BASE_URL}/projects/summary`, { headers: getAuthHeaders() });
  const json: ApiResponse<ProjectSummary> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function getProjectById(
  id: string,
): Promise<ApiResponse<ProjectDetail>> {
  const res = await fetch(`${BASE_URL}/projects/${id}`, {
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<ProjectDetail> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function updateProject(
  id: string,
  data: ProjectCreatePayload,
): Promise<ApiResponse<ProjectDetail>> {
  const res = await fetch(`${BASE_URL}/projects/${id}`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  const json: ApiResponse<ProjectDetail> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function deleteProject(id: string): Promise<ApiResponse<null>> {
  const res = await fetch(`${BASE_URL}/projects/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<null> = await res.json();
  if (!res.ok) throw json;
  return json;
}
