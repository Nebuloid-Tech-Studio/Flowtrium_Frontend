"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authFetch } from "@/lib/utils";

export interface ProjectMilestone {
  id: string;
  title: string;
  description: string | null;
  dueDate: string;
  completedAt: string | null;
}

async function request<T>(
  path: string,
  method: "GET" | "POST" | "PATCH" | "DELETE" = "GET",
  body?: unknown,
): Promise<T> {
  const res = await authFetch(path, {
    method,
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  if (!res.ok) throw json;
  return json.data as T;
}

export function useProjectMilestones(projectId: string) {
  return useQuery({
    queryKey: ["project-milestones", projectId],
    queryFn: () =>
      request<ProjectMilestone[]>(`/projects/${projectId}/milestones`),
    enabled: !!projectId,
    staleTime: 60_000,
  });
}

export function useMilestoneActions(projectId: string) {
  const queryClient = useQueryClient();
  const refresh = () => {
    queryClient.invalidateQueries({
      queryKey: ["project-milestones", projectId],
    });
    queryClient.invalidateQueries({ queryKey: ["project-activity", projectId] });
  };

  const create = useMutation({
    mutationFn: (input: {
      title: string;
      dueDate: string;
      description?: string;
    }) => request(`/projects/${projectId}/milestones`, "POST", input),
    onSuccess: refresh,
  });

  const update = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: { title?: string; dueDate?: string; completed?: boolean };
    }) => request(`/projects/${projectId}/milestones/${id}`, "PATCH", data),
    onSuccess: refresh,
  });

  const remove = useMutation({
    mutationFn: (id: string) =>
      request(`/projects/${projectId}/milestones/${id}`, "DELETE"),
    onSuccess: refresh,
  });

  return { create, update, remove };
}
