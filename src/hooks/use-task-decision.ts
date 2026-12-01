"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authFetch } from "@/lib/utils";
import { DASHBOARD_KEY } from "@/hooks/use-dashboard";

async function post(path: string, body?: unknown) {
  const res = await authFetch(path, {
    method: "POST",
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  if (!res.ok) throw json;
  return json.data;
}

/** Approve a task under review, or send it back for a revision with a reason. */
export function useTaskDecision(projectId: string) {
  const queryClient = useQueryClient();
  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["projects"] });
    queryClient.invalidateQueries({ queryKey: ["approval-obligations"] });
    queryClient.invalidateQueries({ queryKey: ["task-reviews"] });
    queryClient.invalidateQueries({ queryKey: DASHBOARD_KEY });
    queryClient.invalidateQueries({ queryKey: ["project-tasks", projectId] });
    queryClient.invalidateQueries({
      queryKey: ["project-activity", projectId],
    });
  };

  const approve = useMutation({
    mutationFn: (taskId: string) => post(`/tasks/${taskId}/approve`),
    onSuccess: refresh,
  });

  const requestRevision = useMutation({
    mutationFn: ({ taskId, reason }: { taskId: string; reason: string }) =>
      post(`/tasks/${taskId}/reject`, { reason }),
    onSuccess: refresh,
  });

  return { approve, requestRevision };
}
