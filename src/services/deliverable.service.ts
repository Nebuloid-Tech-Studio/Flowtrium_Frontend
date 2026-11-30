import type { ApiResponse } from "@/lib/api";
import { authFetch } from "@/lib/utils";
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
  const res = await authFetch(`/tasks/${taskId}/deliverables`);
  const json: ApiResponse<DeliverableListItem[]> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function createDeliverable(
  taskId: string,
  data: { name: string; requiresApproval?: boolean },
): Promise<ApiResponse<DeliverableListItem>> {
  const res = await authFetch(`/tasks/${taskId}/deliverables`, {
    method: "POST",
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
  const res = await authFetch(
    `/tasks/${taskId}/deliverables/${deliverableId}/versions`,
    {
      method: "POST",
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
  const res = await authFetch(`/tasks/${taskId}/deliverables/${deliverableId}`);
  const json: ApiResponse<DeliverableListItem> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function getDeliverableVersions(
  taskId: string,
  deliverableId: string,
): Promise<ApiResponse<DeliverableVersion[]>> {
  const res = await authFetch(`/tasks/${taskId}/deliverables/${deliverableId}/versions`);
  const json: ApiResponse<DeliverableVersion[]> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function approveDeliverableVersion(
  taskId: string,
  deliverableId: string,
  versionId: string,
): Promise<ApiResponse<DeliverableVersion>> {
  const res = await authFetch(`/tasks/${taskId}/deliverables/${deliverableId}/versions/${versionId}/approve`, { method: "POST" });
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
  const res = await authFetch(
    `/tasks/${taskId}/deliverables/${deliverableId}/versions/${versionId}/reject`,
    {
      method: "POST",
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
  const res = await authFetch(
    `/tasks/${taskId}/deliverables/${deliverableId}/versions/${versionId}/request-changes`,
    {
      method: "POST",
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
  const res = await authFetch(`/tasks/${taskId}/deliverables/${deliverableId}/versions/${versionId}/annotations`);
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
  const res = await authFetch(
    `/tasks/${taskId}/deliverables/${deliverableId}/versions/${versionId}/annotations`,
    {
      method: "POST",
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
  const res = await authFetch(
    `/tasks/${taskId}/deliverables/${deliverableId}/versions/${versionId}/annotations/${annotationId}`,
    {
      method: "DELETE",
    },
  );
  const json: ApiResponse<null> = await res.json();
  if (!res.ok) throw json;
  return json;
}
