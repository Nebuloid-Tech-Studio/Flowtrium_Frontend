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
  byPerson: { name: string; total: number; completed: number; overdue: number }[];
  overdue: {
    id: string;
    title: string;
    deadline: string;
    project: string;
    assignee: string;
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
