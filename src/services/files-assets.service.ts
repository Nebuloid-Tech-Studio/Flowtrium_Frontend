import type { ApiResponse } from "@/lib/api";
import { BASE_URL, authFetch, getAuthHeaders } from "@/lib/utils";
import type {
  FilesAssetsQueryParams,
  FilesAssetsResponse,
  AssetProjectsResponse,
  AssetTasksResponse,
  AssetFilesResponse,
  ProjectFilesResponse,
  ProjectFileVersion,
  FileSearchResult,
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

// ---------- A project's own files: folders, versions, moving, search ----------

async function readJson<T>(res: Response): Promise<T> {
  const json: ApiResponse<T> = await res.json();
  if (!res.ok) throw json;
  return json.data as T;
}

export async function getProjectFiles(projectId: string): Promise<ProjectFilesResponse> {
  return readJson(await authFetch(`/files-assets/projects/${projectId}/files`));
}

export async function uploadProjectFile(
  projectId: string,
  file: File,
  folderId: string | null,
): Promise<unknown> {
  const body = new FormData();
  body.append("file", file);
  if (folderId) body.append("folderId", folderId);
  return readJson(
    await authFetch(`/files-assets/projects/${projectId}/files`, { method: "POST", body }),
  );
}

export async function uploadProjectFileVersion(
  projectId: string,
  fileId: string,
  file: File,
): Promise<{ id: string; versionNumber: number }> {
  const body = new FormData();
  body.append("file", file);
  return readJson(
    await authFetch(`/files-assets/projects/${projectId}/files/${fileId}/versions`, {
      method: "POST",
      body,
    }),
  );
}

export async function getProjectFileVersions(
  projectId: string,
  fileId: string,
): Promise<ProjectFileVersion[]> {
  return readJson(
    await authFetch(`/files-assets/projects/${projectId}/files/${fileId}/versions`),
  );
}

export async function moveProjectFile(
  projectId: string,
  fileId: string,
  folderId: string | null,
): Promise<unknown> {
  return readJson(
    await authFetch(`/files-assets/projects/${projectId}/files/${fileId}`, {
      method: "PATCH",
      body: JSON.stringify({ folderId: folderId ?? "root" }),
    }),
  );
}

export async function deleteProjectFile(projectId: string, fileId: string): Promise<unknown> {
  return readJson(
    await authFetch(`/files-assets/projects/${projectId}/files/${fileId}`, { method: "DELETE" }),
  );
}

export async function createProjectFolder(projectId: string, name: string): Promise<unknown> {
  return readJson(
    await authFetch(`/files-assets/projects/${projectId}/folders`, {
      method: "POST",
      body: JSON.stringify({ name }),
    }),
  );
}

export async function renameProjectFolder(
  projectId: string,
  folderId: string,
  name: string,
): Promise<unknown> {
  return readJson(
    await authFetch(`/files-assets/projects/${projectId}/folders/${folderId}`, {
      method: "PATCH",
      body: JSON.stringify({ name }),
    }),
  );
}

export async function deleteProjectFolder(projectId: string, folderId: string): Promise<unknown> {
  return readJson(
    await authFetch(`/files-assets/projects/${projectId}/folders/${folderId}`, {
      method: "DELETE",
    }),
  );
}

export async function searchFiles(
  q: string,
): Promise<{ files: FileSearchResult[]; query: string }> {
  return readJson(await authFetch(`/files-assets/search?q=${encodeURIComponent(q)}`));
}
