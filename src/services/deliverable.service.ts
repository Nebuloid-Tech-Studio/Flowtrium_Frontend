import type { ApiResponse } from "@/lib/api";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";
import type { DeliverableListItem, DeliverableVersion } from "@/types/deliverable";

export async function getDeliverablesByTask(
  taskId: string,
): Promise<ApiResponse<DeliverableListItem[]>> {
  const res = await fetch(`${BASE_URL}/tasks/${taskId}/deliverables`, {
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<DeliverableListItem[]> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function getDeliverable(
  taskId: string,
  deliverableId: string,
): Promise<ApiResponse<DeliverableListItem>> {
  const res = await fetch(
    `${BASE_URL}/tasks/${taskId}/deliverables/${deliverableId}`,
    { headers: getAuthHeaders() },
  );
  const json: ApiResponse<DeliverableListItem> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function getDeliverableVersions(
  taskId: string,
  deliverableId: string,
): Promise<ApiResponse<DeliverableVersion[]>> {
  const res = await fetch(
    `${BASE_URL}/tasks/${taskId}/deliverables/${deliverableId}/versions`,
    { headers: getAuthHeaders() },
  );
  const json: ApiResponse<DeliverableVersion[]> = await res.json();
  if (!res.ok) throw json;
  return json;
}
