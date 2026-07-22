import type { ApiResponse } from "@/lib/api";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";
import type { ProjectDefaults } from "@/types/project-defaults";

export async function getProjectDefaults(): Promise<ProjectDefaults> {
  const res = await fetch(`${BASE_URL}/project-defaults`, {
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<ProjectDefaults> = await res.json();
  if (!res.ok) throw { ...json, status: res.status };
  if (!json.data) throw new Error("Project defaults not found");
  return json.data;
}

export async function updateProjectDefaults(
  data: Partial<
    Pick<
      ProjectDefaults,
      | "defaultPriority"
      | "defaultVisibility"
      | "allowMemberInvite"
      | "allowFileSharing"
      | "autoAssignProjectManager"
      | "inheritApprovalWorkflow"
      | "inheritWorkingSchedule"
      | "inheritProjectStatuses"
    >
  > & {
    defaultProjectManagerId?: number | null;
    defaultDepartmentId?: number | null;
  },
): Promise<ProjectDefaults> {
  const res = await fetch(`${BASE_URL}/project-defaults`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  const json: ApiResponse<ProjectDefaults> = await res.json();
  if (!res.ok) throw { ...json, status: res.status };
  if (!json.data) throw new Error("Failed to update project defaults");
  return json.data;
}
