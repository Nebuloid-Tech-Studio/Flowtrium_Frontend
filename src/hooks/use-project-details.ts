"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authFetch } from "@/lib/utils";
import { getActivityLogs } from "@/services/activity-log.service";
import {
  deleteProjectAttachment,
  getProjectAttachments,
  uploadProjectAttachment,
} from "@/services/project-attachment.service";
import type { TaskListItem } from "@/types/task";

export interface ProjectMemberRow {
  userId: number;
  name: string | null;
  email: string | null;
  avatar: string | null;
  roleInProject: string | null;
}

export type { ActivityLog as ProjectActivityRow } from "@/services/activity-log.service";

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
      getData<{ data: ProjectFile[] }>(
        `/files-assets?projectId=${projectId}&limit=100`,
      ).then((d) => d.data),
    enabled: !!projectId,
    staleTime: 60_000,
  });
}

export function useProjectTasks(projectId: string) {
  return useQuery({
    queryKey: ["project-tasks", projectId],
    queryFn: () =>
      getData<{ tasks: TaskListItem[] }>(
        `/projects/${projectId}/tasks?limit=100`,
      ),
    enabled: !!projectId,
    staleTime: 60_000,
  });
}

export function useProjectMembers(projectId: string) {
  return useQuery({
    queryKey: ["project-members", projectId],
    queryFn: () =>
      getData<ProjectMemberRow[]>(`/projects/${projectId}/members`),
    enabled: !!projectId,
    staleTime: 60_000,
  });
}

export function useProjectAttachments(projectId: string) {
  return useQuery({
    queryKey: ["project-attachments", projectId],
    queryFn: () => getProjectAttachments(projectId),
    enabled: !!projectId,
    staleTime: 60_000,
  });
}

export function useUploadProjectAttachment(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => uploadProjectAttachment(projectId, file),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["project-attachments", projectId] });
      qc.invalidateQueries({ queryKey: ["project-activity", projectId] });
    },
  });
}

export function useDeleteProjectAttachment(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (attachmentId: string) => deleteProjectAttachment(projectId, attachmentId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["project-attachments", projectId] });
      qc.invalidateQueries({ queryKey: ["project-activity", projectId] });
    },
  });
}

export function useProjectActivity(projectId: string) {
  return useQuery({
    queryKey: ["project-activity", projectId],
    queryFn: async () =>
      (await getActivityLogs(1, "", { projectId, limit: 100 })).logs,
    enabled: !!projectId,
    staleTime: 60_000,
  });
}
