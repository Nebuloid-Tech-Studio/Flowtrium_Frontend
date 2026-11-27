"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authFetch } from "@/lib/utils";
import {
  createDeliverable,
  createDeliverableVersion,
  getDeliverablesByTask,
} from "@/services/deliverable.service";
import type { DeliverableListItem } from "@/types/deliverable";

function baseName(file: File): string {
  const name = file.name.replace(/\.[^.]+$/, "").trim();
  return (name || "Design").slice(0, 255);
}

export function useDesignDeliverables(taskId: string | null) {
  return useQuery({
    queryKey: ["design-deliverables", taskId],
    queryFn: async () => {
      if (!taskId) throw new Error("Task ID is required");
      const res = await getDeliverablesByTask(taskId);
      const items = res.data || [];
      return items.filter((d) => d.deliveryType === "DESIGN");
    },
    enabled: !!taskId,
    retry: 1,
    // No staleTime of its own: the section's short default lets a design move to its new section
    // after a decision, including one made by someone else, when the page or tab is returned to.
  });
}

export function useCreateDesignDeliverable(taskId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (file: File) => {
      const delRes = await createDeliverable(taskId, {
        name: baseName(file),
        requiresApproval: true,
      });
      if (!delRes.data) throw new Error("Failed to create deliverable");
      const deliverable: DeliverableListItem = delRes.data;
      await createDeliverableVersion(taskId, deliverable.id, file, "DESIGN");
      return deliverable;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["design-deliverables", taskId] });
      qc.invalidateQueries({ queryKey: ["task", taskId] });
      qc.invalidateQueries({ queryKey: ["approvals"] });
    },
  });
}

export function useUploadDesignVersion(taskId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      deliverableId,
      file,
    }: {
      deliverableId: string;
      file: File;
    }) => createDeliverableVersion(taskId, deliverableId, file, "DESIGN"),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["design-deliverables", taskId] });
      qc.invalidateQueries({ queryKey: ["approvals"] });
    },
  });
}

/** Discards your own unsubmitted draft. Submitted versions are not affected. */
export function useRemoveDraft(taskId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (deliverableId: string) => {
      const res = await authFetch(`/tasks/${taskId}/deliverables/${deliverableId}/draft`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) throw json;
      return json;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["design-deliverables", taskId] });
    },
  });
}

/** Copies an approved subtask design into its parent task's Design Previews. */
export function useIntegrateDesign(subtaskId: string, parentTaskId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ deliverableId, versionId }: { deliverableId: string; versionId: string }) => {
      const res = await authFetch(
        `/tasks/${subtaskId}/deliverables/${deliverableId}/versions/${versionId}/integrate`,
        { method: "POST" },
      );
      const json = await res.json();
      if (!res.ok) throw json;
      return json;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["design-deliverables", subtaskId] });
      if (parentTaskId) qc.invalidateQueries({ queryKey: ["design-deliverables", parentTaskId] });
      if (parentTaskId) qc.invalidateQueries({ queryKey: ["task", parentTaskId] });
    },
  });
}
