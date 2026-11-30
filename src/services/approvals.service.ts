import type { ApiResponse } from "@/lib/api";
import { authFetch } from "@/lib/utils";
import type {
  ApprovalCard,
  ApprovalSort,
  ApprovalView,
  ApprovalsListResponse,
  DeliverableApprovalState,
  DeliveryType,
} from "@/types/deliverable";
import type { TaskPriority } from "@/types/task";

export interface ApprovalsQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: "ALL" | DeliverableApprovalState;
  projectId?: string;
  priority?: TaskPriority;
  deliveryType?: DeliveryType;
  view?: ApprovalView;
  card?: ApprovalCard;
  submittedFrom?: string;
  submittedTo?: string;
  sort?: ApprovalSort;
}

export async function getApprovals(
  params: ApprovalsQueryParams = {},
  signal?: AbortSignal,
): Promise<ApiResponse<ApprovalsListResponse>> {
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") searchParams.set(key, String(value));
  }
  const qs = searchParams.toString();
  const res = await authFetch(`/approvals${qs ? `?${qs}` : ""}`, { signal });
  const json: ApiResponse<ApprovalsListResponse> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export interface ObligationCounts {
  total: number;
  overdue: number;
  dueToday: number;
}

/** What the viewer must decide now: the sidebar number, its split, and per-project and per-parent counts. */
export interface ApprovalObligations {
  today: string;
  total: number;
  taskReviews: ObligationCounts;
  designApprovals: ObligationCounts;
  byProject: Record<string, number>;
  subtasksWaitingByParent: Record<string, number>;
}

export interface TaskReviewRow {
  taskId: string;
  title: string;
  projectId: string | null;
  projectName: string | null;
  parentTaskId: string | null;
  deadline: string | null;
  /** The task deadline against today: overdue, due today, later or none. Approvals have no deadline of their own. */
  timing: "OVERDUE" | "DUE_TODAY" | "LATER" | "NONE";
}

export interface TaskReviewsPage {
  today: string;
  items: TaskReviewRow[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export async function getApprovalObligations(): Promise<ApprovalObligations> {
  const res = await authFetch("/approvals/obligations");
  const json: ApiResponse<ApprovalObligations> = await res.json();
  if (!res.ok || !json.data) throw json;
  return json.data;
}

export async function getTaskReviews(page: number, limit: number): Promise<TaskReviewsPage> {
  const res = await authFetch(`/approvals/task-reviews?page=${page}&limit=${limit}`);
  const json: ApiResponse<TaskReviewsPage> = await res.json();
  if (!res.ok || !json.data) throw json;
  return json.data;
}
