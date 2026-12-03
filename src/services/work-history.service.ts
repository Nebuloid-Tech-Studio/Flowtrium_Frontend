import type { ApiResponse } from "@/lib/api";
import { authFetch, getAccessToken } from "@/lib/utils";
import type { RevisionRequest, RevisionResult, WorkHistory } from "@/types/work-history";

async function answer<T>(res: Response): Promise<T> {
  const json: ApiResponse<T> = await res.json();
  if (!res.ok || json.data === undefined || json.data === null) throw json;
  return json.data;
}

export async function getWorkHistory(taskId: string): Promise<WorkHistory> {
  return answer<WorkHistory>(await authFetch(`/tasks/${taskId}/work-history`));
}

/** Reopens the existing task or subtask for a revision. Sending it again changes nothing. */
export async function requestRevision(taskId: string, input: RevisionRequest): Promise<RevisionResult> {
  return answer<RevisionResult>(
    await authFetch(`/tasks/${taskId}/revisions`, { method: "POST", body: JSON.stringify(input) }),
  );
}

/** Gives a task or subtask to someone else. Nothing is submitted or sent back by this. */
export async function reassignWork(taskId: string, parentTaskId: string | null, assigneeId: number): Promise<void> {
  const path = parentTaskId ? `/tasks/${parentTaskId}/subtasks/${taskId}` : `/tasks/${taskId}`;
  const res = await authFetch(path, { method: "PATCH", body: JSON.stringify({ assigneeId }) });
  if (!res.ok) throw await res.json();
}

/** Saves one version's file through the signed-in download route. */
export async function downloadVersionFile(version: {
  taskId: string;
  deliverableId: string;
  versionId: string;
  originalName: string;
}): Promise<void> {
  const url = `/api/tasks/${version.taskId}/deliverables/${version.deliverableId}/versions/${version.versionId}/download`;
  const res = await fetch(`${window.location.origin}${url}`, {
    headers: { Authorization: `Bearer ${getAccessToken()}` },
  });
  if (!res.ok) throw new Error("This file could not be downloaded.");
  const objectUrl = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = objectUrl;
  a.download = version.originalName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(objectUrl);
}
