import type { ApiResponse } from "@/lib/api";
import { authFetch } from "@/lib/utils";
import { type MyWorkzenHolidays, WorkzenRequestError } from "@/types/workzen-holiday";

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
      result?.message || "WorkZen holidays could not be loaded.",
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

/**
 * Any role: the signed-in person's own applicable holiday calendar. The server derives the employee
 * from the session; no employee id is ever sent from the client.
 */
export const getMyWorkzenHolidays = (params: { from: string; to: string }) =>
  request<MyWorkzenHolidays>(`/organization/workzen/me/holidays${query({ ...params })}`);
