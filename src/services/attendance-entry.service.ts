import { authFetch } from "@/lib/utils";
import type { ApiResponse } from "@/lib/api";
import type {
  AttendanceEntryRequest,
  EntryRequestInput,
} from "@/types/attendance-entry";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await authFetch(path, options);
  const result: ApiResponse<T> = await response.json();
  if (!response.ok || !result.success)
    throw new Error(
      result.errors?.join(". ") ||
        result.message ||
        "Unable to complete the manual entry request",
    );
  return result.data as T;
}

export const submitEntryRequest = (data: EntryRequestInput) =>
  request<AttendanceEntryRequest>("/attendance/entry-requests", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const getMyEntryRequests = () =>
  request<AttendanceEntryRequest[]>("/attendance/entry-requests/mine");

export const getPendingEntryRequests = () =>
  request<AttendanceEntryRequest[]>("/attendance/entry-requests/pending");

export const decideEntryRequest = (
  id: string,
  decision: "APPROVE" | "REJECT",
  note?: string,
) =>
  request<AttendanceEntryRequest>(`/attendance/entry-requests/${id}/decision`, {
    method: "POST",
    body: JSON.stringify({ decision, note: note || null }),
  });
