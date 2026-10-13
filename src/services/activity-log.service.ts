import type { ApiResponse } from "@/lib/api";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";

export interface ActivityLog {
  id: string;
  action: string;
  details: Record<string, unknown> | null;
  createdAt: string;
  user: { id: number; name: string } | null;
  task: { id: string; title: string };
  project: { id: string; name: string } | null;
}

export interface ActivityLogPage {
  logs: ActivityLog[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export async function getActivityLogs(
  page: number,
  search: string,
): Promise<ActivityLogPage> {
  const params = new URLSearchParams({ page: String(page), limit: "20" });
  if (search.trim()) params.set("search", search.trim());
  const res = await fetch(`${BASE_URL}/activity-logs?${params}`, {
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<ActivityLogPage> = await res.json();
  if (!res.ok) throw json;
  return json.data as ActivityLogPage;
}
