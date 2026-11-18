"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authFetch } from "@/lib/utils";

export interface CoManagerPermissions {
  canCreateTasks: boolean;
  canEditTasks: boolean;
  canSubmitWork: boolean;
  canApproveWork: boolean;
  canAddEmployees: boolean;
  canManageSubtasks: boolean;
}

export interface CoManagerRow {
  userId: number;
  name: string | null;
  email: string | null;
  avatar: string | null;
  grantedBy: number | null;
  permissions: CoManagerPermissions;
}

export interface DeletionRequestRow {
  id: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  requestedBy: number;
  decidedBy: number | null;
  decidedAt: string | null;
  createdAt: string;
}

export const PERMISSION_LABELS: { key: keyof CoManagerPermissions; label: string }[] = [
  { key: "canCreateTasks", label: "Create tasks" },
  { key: "canEditTasks", label: "Edit tasks" },
  { key: "canSubmitWork", label: "Submit work for review" },
  { key: "canApproveWork", label: "Approve or reject work" },
  { key: "canAddEmployees", label: "Add employees" },
  { key: "canManageSubtasks", label: "Manage subtasks" },
];

export const NO_PERMISSIONS: CoManagerPermissions = {
  canCreateTasks: false,
  canEditTasks: false,
  canSubmitWork: false,
  canApproveWork: false,
  canAddEmployees: false,
  canManageSubtasks: false,
};

async function send<T = unknown>(path: string, method: string, body?: unknown): Promise<T> {
  const res = await authFetch(path, {
    method,
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  if (!res.ok) throw json;
  return json.data as T;
}

export function useCoManagers(projectId: string) {
  return useQuery({
    queryKey: ["project-co-managers", projectId],
    queryFn: async () => {
      const res = await authFetch(`/projects/${projectId}/co-managers`);
      const json = await res.json();
      if (!res.ok) throw json;
      return (json.data ?? []) as CoManagerRow[];
    },
    enabled: !!projectId,
  });
}

export interface CoManagerCandidate {
  id: number;
  name: string | null;
  email: string | null;
}

/** Managers who can be added as co-managers (not the project manager, not current co-managers). */
export function useCoManagerCandidates(projectId: string, enabled: boolean) {
  return useQuery({
    queryKey: ["project-co-manager-candidates", projectId],
    queryFn: async () => {
      const res = await authFetch(`/projects/${projectId}/co-manager-candidates`);
      const json = await res.json();
      if (!res.ok) throw json;
      return (json.data ?? []) as CoManagerCandidate[];
    },
    enabled: !!projectId && enabled,
  });
}

export function useDeletionRequests(projectId: string) {
  return useQuery({
    queryKey: ["project-deletion-requests", projectId],
    queryFn: async () => {
      const res = await authFetch(`/projects/${projectId}/deletion-requests`);
      const json = await res.json();
      if (!res.ok) throw json;
      return (json.data ?? []) as DeletionRequestRow[];
    },
    enabled: !!projectId,
  });
}

/** Grants, changes and removals of co-managers, and the deletion requests that go with them. */
export function useCoManagerActions(projectId: string) {
  const queryClient = useQueryClient();
  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["project-co-managers", projectId] });
    queryClient.invalidateQueries({ queryKey: ["project-co-manager-candidates", projectId] });
    queryClient.invalidateQueries({ queryKey: ["project-deletion-requests", projectId] });
    queryClient.invalidateQueries({ queryKey: ["project-activity", projectId] });
  };

  const add = useMutation({
    mutationFn: (input: { userId: number; permissions: CoManagerPermissions }) =>
      send(`/projects/${projectId}/co-managers`, "POST", input),
    onSuccess: refresh,
  });

  const update = useMutation({
    mutationFn: (input: { userId: number; permissions: CoManagerPermissions }) =>
      send(`/projects/${projectId}/co-managers/${input.userId}`, "PATCH", {
        permissions: input.permissions,
      }),
    onSuccess: refresh,
  });

  const remove = useMutation({
    mutationFn: (userId: number) => send(`/projects/${projectId}/co-managers/${userId}`, "DELETE"),
    onSuccess: refresh,
  });

  const requestDeletion = useMutation({
    mutationFn: () => send(`/projects/${projectId}/deletion-requests`, "POST"),
    onSuccess: refresh,
  });

  const decideDeletion = useMutation({
    mutationFn: (input: { requestId: string; approve: boolean }) =>
      send(
        `/projects/${projectId}/deletion-requests/${input.requestId}/${input.approve ? "approve" : "reject"}`,
        "POST",
      ),
    onSuccess: () => {
      refresh();
      queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
  });

  return { add, update, remove, requestDeletion, decideDeletion };
}
