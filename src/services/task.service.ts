import type { ApiResponse } from "@/lib/api";
import { BASE_URL, authFetch, getAuthHeaders } from "@/lib/utils";
import type {
  AttachmentType,
  CreateSubtaskPayload,
  CreateTaskPayload,
  SubtaskUpdatePayload,
  TaskActivityLog,
  TaskAttachmentItem,
  TaskComment,
  TaskDetail,
  TaskListItem,
  TaskReviewDetail,
  TaskSubtask,
  TasksListResponse,
  TaskType,
  UpdateTaskPayload,
} from "@/types/task";

export interface TaskListParams {
  page?: number;
  limit?: number;
  search?: string;
  statusId?: string;
  projectId?: string;
  priority?: string;
  departmentId?: number;
  assigneeId?: number;
  dueDate?: string;
  overdue?: boolean;
  completion?: "ongoing" | "completed";
  workflow?: "revision";
  view?: "hierarchy";
  type?: TaskType | "ALL";
  /** Only the tasks this viewer must review or send back now. */
  needsMyReview?: boolean;
}

export async function getTasks(
  params?: TaskListParams,
): Promise<ApiResponse<TasksListResponse>> {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set("page", String(params.page));
  if (params?.limit) searchParams.set("limit", String(params.limit));
  if (params?.search) searchParams.set("search", params.search);
  if (params?.statusId) searchParams.set("statusId", params.statusId);
  if (params?.projectId) searchParams.set("projectId", params.projectId);
  if (params?.priority) searchParams.set("priority", params.priority);
  if (params?.departmentId)
    searchParams.set("departmentId", String(params.departmentId));
  if (params?.assigneeId)
    searchParams.set("assigneeId", String(params.assigneeId));
  if (params?.dueDate) searchParams.set("dueDate", params.dueDate);
  if (params?.overdue) searchParams.set("overdue", "true");
  if (params?.type) searchParams.set("type", params.type);
  if (params?.completion) searchParams.set("completion", params.completion);
  if (params?.workflow) searchParams.set("workflow", params.workflow);
  if (params?.view) searchParams.set("view", params.view);
  if (params?.needsMyReview) searchParams.set("needsMyReview", "true");
  const qs = searchParams.toString();
  const url = `${BASE_URL}/tasks${qs ? `?${qs}` : ""}`;
  const res = await fetch(url, { headers: getAuthHeaders() });
  const json: ApiResponse<TasksListResponse> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function createTask(
  projectId: string,
  payload: CreateTaskPayload,
): Promise<ApiResponse<TaskListItem>> {
  const res = await fetch(`${BASE_URL}/projects/${projectId}/tasks`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  const json: ApiResponse<TaskListItem> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function getTaskById(
  taskId: string,
): Promise<ApiResponse<TaskReviewDetail>> {
  const res = await authFetch(`/tasks/${taskId}`);
  const json: ApiResponse<TaskReviewDetail> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function updateTask(
  taskId: string,
  payload: UpdateTaskPayload,
): Promise<ApiResponse<TaskDetail>> {
  const res = await fetch(`${BASE_URL}/tasks/${taskId}`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  const json: ApiResponse<TaskDetail> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function deleteTask(taskId: string): Promise<ApiResponse<null>> {
  const res = await fetch(`${BASE_URL}/tasks/${taskId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<null> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function getTaskComments(
  taskId: string,
): Promise<ApiResponse<TaskComment[]>> {
  const res = await fetch(`${BASE_URL}/tasks/${taskId}/comments`, {
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<TaskComment[]> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function addTaskComment(
  taskId: string,
  comment: string,
): Promise<ApiResponse<TaskComment>> {
  const res = await fetch(`${BASE_URL}/tasks/${taskId}/comments`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ comment }),
  });
  const json: ApiResponse<TaskComment> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function updateTaskComment(
  taskId: string,
  commentId: string,
  comment: string,
): Promise<ApiResponse<TaskComment>> {
  const res = await fetch(`${BASE_URL}/tasks/${taskId}/comments/${commentId}`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify({ comment }),
  });
  const json: ApiResponse<TaskComment> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function deleteTaskComment(
  taskId: string,
  commentId: string,
): Promise<ApiResponse<null>> {
  const res = await fetch(`${BASE_URL}/tasks/${taskId}/comments/${commentId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<null> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function getTaskAttachments(
  taskId: string,
): Promise<ApiResponse<TaskAttachmentItem[]>> {
  const res = await fetch(`${BASE_URL}/tasks/${taskId}/attachments`, {
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<TaskAttachmentItem[]> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function uploadTaskAttachment(
  taskId: string,
  file: File,
  attachmentType: AttachmentType = "FILE",
): Promise<ApiResponse<TaskAttachmentItem>> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("attachmentType", attachmentType);
  const headers = getAuthHeaders();
  delete headers["Content-Type"];
  const res = await fetch(`${BASE_URL}/tasks/${taskId}/attachments`, {
    method: "POST",
    headers,
    body: formData,
  });
  const json: ApiResponse<TaskAttachmentItem> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function deleteTaskAttachment(
  taskId: string,
  attachmentId: string,
): Promise<ApiResponse<null>> {
  const res = await fetch(
    `${BASE_URL}/tasks/${taskId}/attachments/${attachmentId}`,
    {
      method: "DELETE",
      headers: getAuthHeaders(),
    },
  );
  const json: ApiResponse<null> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function createTaskLink(
  taskId: string,
  title: string,
  url: string,
): Promise<ApiResponse<TaskAttachmentItem>> {
  const res = await fetch(`${BASE_URL}/tasks/${taskId}/attachments/link`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ title, url }),
  });
  const json: ApiResponse<TaskAttachmentItem> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function getTaskActivity(
  taskId: string,
): Promise<ApiResponse<TaskActivityLog[]>> {
  const res = await authFetch(`/tasks/${taskId}/activity`);
  const json: ApiResponse<TaskActivityLog[]> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function submitTaskForReview(
  taskId: string,
): Promise<ApiResponse<TaskReviewDetail>> {
  const res = await fetch(`${BASE_URL}/tasks/${taskId}/review`, {
    method: "POST",
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<TaskReviewDetail> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function approveTask(
  taskId: string,
  remark?: string,
): Promise<ApiResponse<TaskReviewDetail>> {
  const res = await fetch(`${BASE_URL}/tasks/${taskId}/approve`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ remark: remark?.trim() || undefined }),
  });
  const json: ApiResponse<TaskReviewDetail> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function rejectTask(
  taskId: string,
  reason: string,
): Promise<ApiResponse<TaskReviewDetail>> {
  const res = await fetch(`${BASE_URL}/tasks/${taskId}/reject`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ reason }),
  });
  const json: ApiResponse<TaskReviewDetail> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function listSubtasks(
  taskId: string,
): Promise<ApiResponse<TaskSubtask[]>> {
  const res = await fetch(`${BASE_URL}/tasks/${taskId}/subtasks`, {
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<TaskSubtask[]> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function getSubtaskById(
  taskId: string,
  subtaskId: string,
): Promise<ApiResponse<TaskReviewDetail>> {
  const res = await fetch(`${BASE_URL}/tasks/${taskId}/subtasks/${subtaskId}`, {
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<TaskReviewDetail> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function createSubtask(
  taskId: string,
  payload: CreateSubtaskPayload,
): Promise<ApiResponse<TaskSubtask>> {
  const res = await fetch(`${BASE_URL}/tasks/${taskId}/subtasks`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  const json: ApiResponse<TaskSubtask> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function updateSubtask(
  taskId: string,
  subtaskId: string,
  payload: SubtaskUpdatePayload,
): Promise<ApiResponse<TaskSubtask>> {
  const res = await fetch(`${BASE_URL}/tasks/${taskId}/subtasks/${subtaskId}`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  const json: ApiResponse<TaskSubtask> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function deleteSubtask(
  taskId: string,
  subtaskId: string,
): Promise<ApiResponse<null>> {
  const res = await fetch(`${BASE_URL}/tasks/${taskId}/subtasks/${subtaskId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<null> = await res.json();
  if (!res.ok) throw json;
  return json;
}
