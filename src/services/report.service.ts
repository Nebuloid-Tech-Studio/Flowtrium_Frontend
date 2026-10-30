import type { ApiResponse } from "@/lib/api";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";

export interface TaskReport {
  totals: {
    tasks: number;
    completed: number;
    open: number;
    overdue: number;
    completionRate: number;
  };
  byStatus: { label: string; count: number; color?: string }[];
  byPriority: { label: string; count: number }[];
  byProject: { id: string; name: string; total: number; completed: number }[];
  byPerson: {
    name: string;
    total: number;
    completed: number;
    overdue: number;
  }[];
  overdue: {
    id: string;
    title: string;
    deadline: string;
    project: string;
    assignee: string;
  }[];
  pendingApprovals: {
    id: string;
    title: string;
    project: string;
    assignee: string;
    deadline: string | null;
  }[];
  pendingApprovalCount: number;
  /** Tasks completed in the last 30 days, per person, and how many were on time. */
  productivity: {
    name: string;
    completed30d: number;
    onTime30d: number;
    open: number;
    onTimeRate: number | null;
  }[];
  delayedProjects: {
    id: string;
    name: string;
    status: string;
    deadline: string | null;
    progress: number;
    manager: string | null;
  }[];
}

export async function getTaskReport(): Promise<TaskReport> {
  const res = await fetch(`${BASE_URL}/reports/tasks`, {
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<TaskReport> = await res.json();
  if (!res.ok) throw json;
  return json.data as TaskReport;
}
