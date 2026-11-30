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
