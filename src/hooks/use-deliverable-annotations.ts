"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createDeliverableAnnotation,
  deleteDeliverableAnnotation,
  getDeliverableAnnotations,
} from "@/services/deliverable.service";
import type { CreateDeliverableAnnotationPayload } from "@/types/deliverable";

function annotationKey(taskId: string | null, deliverableId: string | null, versionId: string | null) {
  return ["deliverable-annotations", taskId, deliverableId, versionId];
}

export function useDeliverableAnnotations(
  taskId: string | null,
  deliverableId: string | null,
  versionId: string | null,
) {
  return useQuery({
    queryKey: annotationKey(taskId, deliverableId, versionId),
    queryFn: async () => {
      if (!taskId || !deliverableId || !versionId) {
        return [];
      }
      const res = await getDeliverableAnnotations(taskId, deliverableId, versionId);
      return res.data || [];
    },
    enabled: !!taskId && !!deliverableId && !!versionId,
    retry: 1,
    staleTime: 30 * 1000,
  });
}

export function useCreateDeliverableAnnotation(
  taskId: string | null,
  deliverableId: string | null,
  versionId: string | null,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateDeliverableAnnotationPayload) => {
      if (!taskId || !deliverableId || !versionId) {
        throw new Error("Missing deliverable version context");
      }
      return createDeliverableAnnotation(taskId, deliverableId, versionId, payload);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: annotationKey(taskId, deliverableId, versionId) });
    },
  });
}

export function useDeleteDeliverableAnnotation(
  taskId: string | null,
  deliverableId: string | null,
  versionId: string | null,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (annotationId: string) => {
      if (!taskId || !deliverableId || !versionId) {
        throw new Error("Missing deliverable version context");
      }
      return deleteDeliverableAnnotation(taskId, deliverableId, versionId, annotationId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: annotationKey(taskId, deliverableId, versionId) });
    },
  });
}
