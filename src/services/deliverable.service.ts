import type { ApiResponse } from "@/lib/api";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";
import type {
  CreateDeliverableAnnotationPayload,
  DeliverableAnnotation,
  DeliverableApprovalState,
  DeliverableListItem,
  DeliverableVersion,
  DeliveryType,
} from "@/types/deliverable";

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

export async function createDeliverable(
  taskId: string,
  data: { name: string; requiresApproval?: boolean },
): Promise<ApiResponse<DeliverableListItem>> {
  const res = await fetch(`${BASE_URL}/tasks/${taskId}/deliverables`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  const json: ApiResponse<DeliverableListItem> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function createDeliverableVersion(
  taskId: string,
  deliverableId: string,
  file: File,
  deliveryType: DeliveryType,
): Promise<ApiResponse<DeliverableVersion>> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("deliveryType", deliveryType);
  const headers = getAuthHeaders();
  delete headers["Content-Type"];
  const res = await fetch(
    `${BASE_URL}/tasks/${taskId}/deliverables/${deliverableId}/versions`,
    {
      method: "POST",
      headers,
      body: formData,
    },
  );
  const json: ApiResponse<DeliverableVersion> = await res.json();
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

export async function approveDeliverableVersion(
  taskId: string,
  deliverableId: string,
  versionId: string,
): Promise<ApiResponse<DeliverableVersion>> {
  const res = await fetch(
    `${BASE_URL}/tasks/${taskId}/deliverables/${deliverableId}/versions/${versionId}/approve`,
    { method: "POST", headers: getAuthHeaders() },
  );
  const json: ApiResponse<DeliverableVersion> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function rejectDeliverableVersion(
  taskId: string,
  deliverableId: string,
  versionId: string,
  comment: string,
): Promise<ApiResponse<DeliverableVersion>> {
  const res = await fetch(
    `${BASE_URL}/tasks/${taskId}/deliverables/${deliverableId}/versions/${versionId}/reject`,
    {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ comment }),
    },
  );
  const json: ApiResponse<DeliverableVersion> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function requestChangesDeliverableVersion(
  taskId: string,
  deliverableId: string,
  versionId: string,
  comment: string,
): Promise<ApiResponse<DeliverableVersion>> {
  const res = await fetch(
    `${BASE_URL}/tasks/${taskId}/deliverables/${deliverableId}/versions/${versionId}/request-changes`,
    {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ comment }),
    },
  );
  const json: ApiResponse<DeliverableVersion> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function getDeliverableAnnotations(
  taskId: string,
  deliverableId: string,
  versionId: string,
): Promise<ApiResponse<DeliverableAnnotation[]>> {
  const res = await fetch(
    `${BASE_URL}/tasks/${taskId}/deliverables/${deliverableId}/versions/${versionId}/annotations`,
    { headers: getAuthHeaders() },
  );
  const json: ApiResponse<DeliverableAnnotation[]> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function createDeliverableAnnotation(
  taskId: string,
  deliverableId: string,
  versionId: string,
  payload: CreateDeliverableAnnotationPayload,
): Promise<ApiResponse<DeliverableAnnotation>> {
  const res = await fetch(
    `${BASE_URL}/tasks/${taskId}/deliverables/${deliverableId}/versions/${versionId}/annotations`,
    {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    },
  );
  const json: ApiResponse<DeliverableAnnotation> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function deleteDeliverableAnnotation(
  taskId: string,
  deliverableId: string,
  versionId: string,
  annotationId: string,
): Promise<ApiResponse<null>> {
  const res = await fetch(
    `${BASE_URL}/tasks/${taskId}/deliverables/${deliverableId}/versions/${versionId}/annotations/${annotationId}`,
    {
      method: "DELETE",
      headers: getAuthHeaders(),
    },
  );
  const json: ApiResponse<null> = await res.json();
  if (!res.ok) throw json;
  return json;
}
