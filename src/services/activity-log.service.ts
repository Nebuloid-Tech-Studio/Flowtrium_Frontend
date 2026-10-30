import type { ApiResponse } from "@/lib/api";
import { authFetch } from "@/lib/utils";

export type ActivityKind = "ALL" | "TASKS" | "PROJECTS" | "SIGN_INS";

export interface ActivityLog {
  id: string;
  source: "TASK" | "EVENT";
  action: string;
  details: Record<string, unknown> | null;
  subject: string | null;
  createdAt: string;
  user: { id: number; name: string } | null;
  /** Set for task activity; null for sign-ins, project changes, members and milestones. */
  task: { id: string; title: string } | null;
  project: { id: string; name: string } | null;
}

export interface ActivityLogPage {
  logs: ActivityLog[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export async function getActivityLogs(
  page: number,
  search: string,
  options: { kind?: ActivityKind; projectId?: string; limit?: number } = {},
): Promise<ActivityLogPage> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(options.limit ?? 20),
  });
  if (search.trim()) params.set("search", search.trim());
  if (options.kind && options.kind !== "ALL") params.set("kind", options.kind);
  if (options.projectId) params.set("projectId", options.projectId);
  const res = await authFetch(`/activity-logs?${params}`);
  const json: ApiResponse<ActivityLogPage> = await res.json();
  if (!res.ok) throw json;
  return json.data as ActivityLogPage;
}
