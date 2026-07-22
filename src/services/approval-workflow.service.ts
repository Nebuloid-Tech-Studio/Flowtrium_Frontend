import type { ApiResponse } from "@/lib/api";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";
import type { ApprovalWorkflow } from "@/types/approval-workflow";

export async function getApprovalWorkflow(): Promise<ApprovalWorkflow> {
  const res = await fetch(`${BASE_URL}/approval-workflow`, {
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<ApprovalWorkflow> = await res.json();
  if (!res.ok) throw { ...json, status: res.status };
  if (!json.data) throw new Error("Workflow configuration not found");
  return json.data;
}

export async function updateApprovalWorkflow(
  data: Partial<
    Pick<
      ApprovalWorkflow,
      | "approvalRequiredBeforeCompletion"
      | "multiLevelApproval"
      | "autoNotifyManager"
      | "autoNotifyAdmin"
    >
  >,
): Promise<ApprovalWorkflow> {
  const res = await fetch(`${BASE_URL}/approval-workflow`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  const json: ApiResponse<ApprovalWorkflow> = await res.json();
  if (!res.ok) throw { ...json, status: res.status };
  if (!json.data) throw new Error("Failed to update workflow");
  return json.data;
}
