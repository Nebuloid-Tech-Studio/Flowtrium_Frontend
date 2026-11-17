import type { ApiResponse } from "@/lib/api";
import { authFetch } from "@/lib/utils";
import type {
  AttendanceFilters,
  AttendanceHistory,
  AttendanceSession,
  AttendanceSummary,
  DeviceAgent,
  DeviceType,
} from "@/types/attendance";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await authFetch(path, options);
  const result: ApiResponse<T> = await response.json();
  if (!response.ok || !result.success)
    throw new Error(
      result.errors?.join(". ") ||
        result.message ||
        "Unable to complete attendance request",
    );
  return result.data as T;
}

function queryString(filters: Partial<AttendanceFilters>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters))
    if (value !== undefined) params.set(key, String(value));
  return params.toString();
}

// Attendance writes are available only to the companion device app.
export const getCurrentAttendance = () =>
  request<AttendanceSession | null>("/attendance/current");
export const getAttendanceHistory = (
  team: boolean,
  filters: AttendanceFilters,
) =>
  request<AttendanceHistory>(
    `/attendance/${team ? "sessions" : "my-sessions"}?${queryString(filters)}`,
  );
export const getAttendanceSummary = (
  team: boolean,
  filters: Pick<AttendanceFilters, "from" | "to">,
) =>
  request<AttendanceSummary>(
    `/attendance/${team ? "summary" : "my-summary"}?${queryString(filters)}`,
  );
export const getDeviceAgents = () => request<DeviceAgent[]>("/device-agents");
export const registerDeviceAgent = (data: {
  name: string;
  deviceType: DeviceType;
}) =>
  request<DeviceAgent & { agentSecret: string }>("/device-agents", {
    method: "POST",
    body: JSON.stringify(data),
  });
export const updateDeviceAgent = (
  id: string,
  data: { name?: string; isActive?: boolean },
) =>
  request<DeviceAgent>(`/device-agents/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
export const revokeDeviceAgent = (id: string) =>
  request<DeviceAgent>(`/device-agents/${id}`, { method: "DELETE" });
