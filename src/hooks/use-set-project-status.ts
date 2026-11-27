"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authFetch } from "@/lib/utils";
import type { ProjectStatus } from "@/types/project";

/** Completes or reopens a project. The caller reloads any list it holds outside the query cache. */
export function useProjectLifecycle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ projectId, status }: { projectId: string; status: "COMPLETED" | "ACTIVE" }) => {
      const res = await authFetch(`/projects/${projectId}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      const body = await res.json();
      if (!res.ok) throw body;
      return body;
    },
    onSuccess: (_data, { projectId }) => {
      // "projects" covers the detail and overview queries; the others show what a completed project locks.
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      queryClient.invalidateQueries({ queryKey: ["project-activity", projectId] });
      queryClient.invalidateQueries({ queryKey: ["project-tasks", projectId] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

/** Changes a project's status. Choosing Archived archives it; choosing any other status restores it. */
export function useSetProjectStatus(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (status: ProjectStatus) => {
      const res = await authFetch(`/projects/${projectId}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      const body = await res.json();
      if (!res.ok) throw body;
      return body;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      queryClient.invalidateQueries({ queryKey: ["project-activity", projectId] });
    },
  });
}
