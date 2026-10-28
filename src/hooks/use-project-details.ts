"use client";

import { useQuery } from "@tanstack/react-query";
import { authFetch } from "@/lib/utils";
import type { TaskListItem } from "@/types/task";

export interface ProjectMemberRow {
  userId: number;
  name: string | null;
  email: string | null;
  avatar: string | null;
  roleInProject: string | null;
}

export interface ProjectActivityRow {
  id: string;
  action: string;
  details: Record<string, unknown> | null;
  createdAt: string;
  user: { id: number; name: string } | null;
  task: { id: string; title: string };
  project: { id: string; name: string } | null;
}

async function getData<T>(path: string): Promise<T> {
  const res = await authFetch(path);
  const body = await res.json();
  if (!res.ok) throw body;
  return body.data as T;
}

export interface ProjectFile {
  id: string;
  source: string;
  originalName: string;
  mimeType: string | null;
  fileSize: number | null;
  deliverableName?: string;
  versionNumber?: number;
  uploader: { name: string | null } | null;
  createdAt: string;
}

export function useProjectFiles(projectId: string) {
  return useQuery({
    queryKey: ["project-files", projectId],
    queryFn: () =>
      getData<{ data: ProjectFile[] }>(`/files-assets?projectId=${projectId}&limit=100`).then((d) => d.data),
    enabled: !!projectId,
    staleTime: 60_000,
  });
}

export function useProjectTasks(projectId: string) {
  return useQuery({
    queryKey: ["project-tasks", projectId],
    queryFn: () =>
      getData<{ tasks: TaskListItem[] }>(`/projects/${projectId}/tasks?limit=100`),
    enabled: !!projectId,
    staleTime: 60_000,
  });
}

export function useProjectMembers(projectId: string) {
  return useQuery({
    queryKey: ["project-members", projectId],
    queryFn: () => getData<ProjectMemberRow[]>(`/projects/${projectId}/members`),
    enabled: !!projectId,
    staleTime: 60_000,
  });
}

export function useProjectActivity(projectId: string) {
  return useQuery({
    queryKey: ["project-activity", projectId],
    queryFn: async () => {
      const data = await getData<{ logs: ProjectActivityRow[] }>("/activity-logs?limit=100");
      return data.logs.filter((log) => log.project?.id === projectId);
    },
    enabled: !!projectId,
    staleTime: 60_000,
  });
}
