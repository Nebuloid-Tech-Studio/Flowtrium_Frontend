import type { ApiResponse } from "@/lib/api";
import { authFetch } from "@/lib/utils";
import type {
  CreateDeliverableAnnotationPayload,
  DeliverableAnnotation,
  DeliverableApprovalState,
  DeliverableListItem,
  DeliverableVersion,
  DeliveryType,
  SubtaskRevisionItem,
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

export interface RevisionSubtaskSummary {
  subtaskId: string;
  parentTaskId: string;
  versionId: string;
  title: string;
  status: string | null;
  deadline: string | null;
  assigneeId: number | null;
}

/** Changes an approved design's decision: back to Under Review, Needs changes, or Rejected. The reason is required. */
export async function reopenDeliverableVersion(
  taskId: string,
  deliverableId: string,
  versionId: string,
  input: {
    status: "PENDING_APPROVAL" | "CHANGES_REQUESTED" | "REJECTED";
    reason: string;
    /** Owner only, and only after confirming, when the parent task is completed: the task is reopened with the design. */
    reopenTask?: boolean;
  },
): Promise<ApiResponse<DeliverableVersion>> {
  const res = await authFetch(`/tasks/${taskId}/deliverables/${deliverableId}/versions/${versionId}/reopen`, {
    method: "POST",
    body: JSON.stringify({ ...input, expectedStatus: "APPROVED" }),
  });
  const json: ApiResponse<DeliverableVersion> = await res.json();
  if (!res.ok) throw json;
  return json;
}

/** The revision subtasks answering this design that the viewer may open. */
export async function listRevisionSubtasks(
  taskId: string,
  deliverableId: string,
): Promise<ApiResponse<RevisionSubtaskSummary[]>> {
  const res = await authFetch(`/tasks/${taskId}/deliverables/${deliverableId}/revision-subtasks`);
  const json: ApiResponse<RevisionSubtaskSummary[]> = await res.json();
  if (!res.ok) throw json;
  return json;
}

/**
 * Creates a revision subtask for a rejected or changes-requested design version. The idempotency key is made once per
 * form opening and resent unchanged on retry: a retry returns the same subtask (HTTP 200, created: false), never a second one.
 */
export async function createRevisionSubtask(
  taskId: string,
  deliverableId: string,
  input: {
    versionId: string;
    idempotencyKey: string;
    title: string;
    description: string | null;
    assigneeId: number | null;
    priority: string | null;
    deadline: string | null;
  },
): Promise<ApiResponse<{ subtaskId: string; title: string; versionId: string; created: boolean }>> {
  const res = await authFetch(`/tasks/${taskId}/deliverables/${deliverableId}/revision-subtasks`, {
    method: "POST",
    body: JSON.stringify(input),
  });
  const json: ApiResponse<{ subtaskId: string; title: string; versionId: string; created: boolean }> = await res.json();
  if (!res.ok) throw json;
  return json;
}

/** The assignee removes a rejected or changes-requested design from the submission, or withdraws it from review. */
export async function withdrawDeliverable(
  taskId: string,
  deliverableId: string,
): Promise<ApiResponse<DeliverableListItem>> {
  const res = await authFetch(`/tasks/${taskId}/deliverables/${deliverableId}/withdraw`, { method: "POST" });
  const json: ApiResponse<DeliverableListItem> = await res.json();
  if (!res.ok) throw json;
  return json;
}

/** The parent task's assignee returns a rejected subtask design to its original contributor, with the reviewer's feedback. */
export async function returnDeliverableToContributor(
  subtaskId: string,
  deliverableId: string,
): Promise<ApiResponse<{ subtaskId: string; deliverableId: string; contributorId: number }>> {
  const res = await authFetch(`/tasks/${subtaskId}/deliverables/${deliverableId}/return-to-contributor`, { method: "POST" });
  const json: ApiResponse<{ subtaskId: string; deliverableId: string; contributorId: number }> = await res.json();
  if (!res.ok) throw json;
  return json;
}

/** The eligible subtask designs under this task, for its assignee (empty for everyone else). */
export async function listSubtaskRevisions(
  taskId: string,
): Promise<ApiResponse<SubtaskRevisionItem[]>> {
  const res = await authFetch(`/tasks/${taskId}/subtask-revisions`);
  const json: ApiResponse<SubtaskRevisionItem[]> = await res.json();
  if (!res.ok) throw json;
  return json;
}

/** The assignee removes a design that has no versions at all (an empty required design). Nothing else is deleted. */
export async function deleteEmptyDeliverable(taskId: string, deliverableId: string): Promise<ApiResponse<null>> {
  const res = await authFetch(`/tasks/${taskId}/deliverables/${deliverableId}`, { method: "DELETE" });
  const json: ApiResponse<null> = await res.json();
  if (!res.ok) throw json;
  return json;
}
