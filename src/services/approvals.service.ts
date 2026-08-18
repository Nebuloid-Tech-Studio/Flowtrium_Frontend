import type { ApiResponse } from "@/lib/api";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";
import type {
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
}

export async function getApprovals(
  params?: ApprovalsQueryParams,
): Promise<ApiResponse<ApprovalsListResponse>> {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set("page", String(params.page));
  if (params?.limit) searchParams.set("limit", String(params.limit));
  if (params?.search) searchParams.set("search", params.search);
  if (params?.status) searchParams.set("status", params.status);
  if (params?.projectId) searchParams.set("projectId", params.projectId);
  if (params?.priority) searchParams.set("priority", params.priority);
  if (params?.deliveryType) searchParams.set("deliveryType", params.deliveryType);
  const qs = searchParams.toString();
  const url = `${BASE_URL}/approvals${qs ? `?${qs}` : ""}`;
  const res = await fetch(url, { headers: getAuthHeaders() });
  const json: ApiResponse<ApprovalsListResponse> = await res.json();
  if (!res.ok) throw json;
  return json;
}
