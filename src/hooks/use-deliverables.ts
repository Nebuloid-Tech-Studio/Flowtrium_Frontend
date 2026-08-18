"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
    staleTime: 5 * 60 * 1000,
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
