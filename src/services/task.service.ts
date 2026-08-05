import type { ApiResponse } from "@/lib/api";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";
import type {
  CreateTaskPayload,
  TaskDetail,
  TaskListItem,
  TasksListResponse,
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
): Promise<ApiResponse<TaskDetail>> {
  const res = await fetch(`${BASE_URL}/tasks/${taskId}`, {
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<TaskDetail> = await res.json();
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
