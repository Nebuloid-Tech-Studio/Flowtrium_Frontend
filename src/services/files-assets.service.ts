import type { ApiResponse } from "@/lib/api";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";
import type {
  FilesAssetsQueryParams,
  FilesAssetsResponse,
  AssetProjectsResponse,
  AssetTasksResponse,
  AssetFilesResponse,
} from "@/types/files-assets";

export async function getFilesAssets(
  params?: FilesAssetsQueryParams,
): Promise<ApiResponse<FilesAssetsResponse>> {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set("page", String(params.page));
  if (params?.limit) searchParams.set("limit", String(params.limit));
  if (params?.search) searchParams.set("search", params.search);
  if (params?.type) searchParams.set("type", params.type);
  if (params?.projectId) searchParams.set("projectId", params.projectId);
  if (params?.sortBy) searchParams.set("sortBy", params.sortBy);
  if (params?.sortOrder) searchParams.set("sortOrder", params.sortOrder);
  if (params?.status) searchParams.set("status", params.status);
  const qs = searchParams.toString();
  const url = `${BASE_URL}/files-assets${qs ? `?${qs}` : ""}`;
  const res = await fetch(url, { headers: getAuthHeaders() });
  const json: ApiResponse<FilesAssetsResponse> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function getAssetProjects(): Promise<ApiResponse<AssetProjectsResponse>> {
  const url = `${BASE_URL}/files-assets/projects`;
  const res = await fetch(url, { headers: getAuthHeaders() });
  const json: ApiResponse<AssetProjectsResponse> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function getAssetTasks(
  projectId: string,
): Promise<ApiResponse<AssetTasksResponse>> {
  const url = `${BASE_URL}/files-assets/projects/${projectId}/tasks`;
  const res = await fetch(url, { headers: getAuthHeaders() });
  const json: ApiResponse<AssetTasksResponse> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function getAssetFiles(
  taskId: string,
): Promise<ApiResponse<AssetFilesResponse>> {
  const url = `${BASE_URL}/files-assets/tasks/${taskId}/files`;
  const res = await fetch(url, { headers: getAuthHeaders() });
  const json: ApiResponse<AssetFilesResponse> = await res.json();
  if (!res.ok) throw json;
  return json;
}
