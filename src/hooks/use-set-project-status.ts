"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authFetch } from "@/lib/utils";
import type { ProjectStatus } from "@/types/project";

/** Marks any project Completed. Its tasks become read-only until the project is reopened. */
export function useCompleteProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (projectId: string) => {
      const res = await authFetch(`/projects/${projectId}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "COMPLETED" }),
      });
      const body = await res.json();
      if (!res.ok) throw body;
      return body;
    },
    onSuccess: (_data, projectId) => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      queryClient.invalidateQueries({ queryKey: ["project-activity", projectId] });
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
