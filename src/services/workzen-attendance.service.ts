import type { ApiResponse } from "@/lib/api";
import { authFetch } from "@/lib/utils";
import {
  type MyWorkzenAttendance,
  type WorkzenIdleResponse,
  WorkzenRequestError,
  type WorkzenSessionsResponse,
  type WorkzenSummary,
} from "@/types/workzen-attendance";

async function request<T>(path: string): Promise<T> {
  let response: Response;
  try {
    response = await authFetch(path);
  } catch {
    throw new WorkzenRequestError(
      "network",
      "Could not reach Flowtrium. Check your connection and try again.",
    );
  }
  let result: (ApiResponse<T> & { code?: string }) | null = null;
  try {
    result = (await response.json()) as ApiResponse<T> & { code?: string };
  } catch {
    result = null;
  }
  if (!response.ok || !result?.success) {
    const code =
      result?.code ??
      (response.status === 403 ? "insufficient_scope" : "provider_error");
    throw new WorkzenRequestError(
      code,
      result?.message || "WorkZen attendance could not be loaded.",
    );
  }
  return result.data as T;
}

function query(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") search.set(key, String(value));
  }
  const text = search.toString();
  return text ? `?${text}` : "";
}

export interface WorkzenRangeParams {
  from: string;
  to: string;
  page?: number;
  limit?: number;
  externalEmployeeId?: string;
}

/** Owner only: organization-wide sessions from WorkZen (mapped employees only). */
export const getOrgWorkzenSessions = (params: WorkzenRangeParams) =>
  request<WorkzenSessionsResponse>(
    `/organization/workzen/attendance/sessions${query({ ...params })}`,
  );

/** Owner only: totals for the organization, or for one mapped employee. */
export const getOrgWorkzenSummary = (
  params: Pick<WorkzenRangeParams, "from" | "to" | "externalEmployeeId"> & {
    period: "daily" | "monthly";
  },
) =>
  request<WorkzenSummary>(
    `/organization/workzen/attendance/summary${query({ ...params })}`,
  );

/** Owner with Tracking access only: idle time per mapped employee for the range. */
export const getOrgWorkzenIdle = (params: Pick<WorkzenRangeParams, "from" | "to" | "externalEmployeeId">) =>
  request<WorkzenIdleResponse>(
    `/organization/workzen/attendance/idle${query({ ...params })}`,
  );

/** Owner only: mapped employees, used for the employee filter. */
export const getOrgWorkzenEmployees = (page = 1, limit = 100) =>
  request<{
    items: Array<{
      externalEmployeeId: string;
      status: string;
      employee: { id: string; name: string; email: string } | null;
    }>;
    meta: { page: number; limit: number; total: number; totalPages: number };
  }>(`/organization/workzen/employees${query({ page, limit })}`);

/**
 * Any role: the signed-in person's own attendance. The server derives the employee from the session.
 * `period` groups the summary totals; WorkZen's integration API only supports daily or monthly
 * (defaults to daily). There is no weekly period server-side — weekly totals are grouped on the client
 * from daily data, never invented.
 */
export const getMyWorkzenAttendance = (params: {
  from: string;
  to: string;
  page?: number;
  limit?: number;
  period?: "daily" | "monthly";
}) =>
  request<MyWorkzenAttendance>(
    `/organization/workzen/me/attendance${query({ ...params })}`,
  );
