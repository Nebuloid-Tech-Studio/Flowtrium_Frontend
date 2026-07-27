import type { ApiResponse } from "@/lib/api";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";
import type {
  ProjectCreateData,
  ProjectCreatePayload,
  ProjectCreateResponse,
} from "@/types/project-create";

export async function getProjectCreateData(): Promise<
  ApiResponse<ProjectCreateData>
> {
  const res = await fetch(`${BASE_URL}/projects/create`, {
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<ProjectCreateData> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function createProject(
  data: ProjectCreatePayload,
): Promise<ApiResponse<ProjectCreateResponse>> {
  const res = await fetch(`${BASE_URL}/projects`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  const json: ApiResponse<ProjectCreateResponse> = await res.json();
  if (!res.ok) throw json;
  return json;
}
