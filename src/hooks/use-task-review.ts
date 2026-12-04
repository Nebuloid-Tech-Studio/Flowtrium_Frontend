"use client";

import { type QueryClient, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addTaskComment,
  approveTask,
  createSubtask,
  createTaskLink,
  deleteSubtask,
  deleteTaskAttachment,
  deleteTaskComment,
  getSubtaskById,
  getTaskById,
  getTaskComments,
  listSubtasks,
  rejectTask,
  submitTaskForReview,
  updateSubtask,
  updateTask,
  updateTaskComment,
  uploadTaskAttachment,
} from "@/services/task.service";
import type {
  AttachmentType,
  CreateSubtaskPayload,
  SubtaskUpdatePayload,
  UpdateTaskPayload,
} from "@/types/task";
import { DASHBOARD_KEY } from "@/hooks/use-dashboard";

export function useTaskReview(taskId: string | null) {
  return useQuery({
    queryKey: ["task", taskId],
    queryFn: async () => {
      if (!taskId) throw new Error("Task ID is required");
      return getTaskById(taskId);
    },
    enabled: !!taskId,
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });
}

export function useTaskComments(taskId: string | null) {
  return useQuery({
    queryKey: ["task-comments", taskId],
    queryFn: async () => {
      if (!taskId) throw new Error("Task ID is required");
      return getTaskComments(taskId);
    },
    enabled: !!taskId,
    staleTime: 5 * 60 * 1000,
  });
}

export function useAddComment(taskId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (comment: string) => addTaskComment(taskId, comment),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["task-comments", taskId] });
      qc.invalidateQueries({ queryKey: ["task", taskId] });
    },
  });
}

export function useUpdateComment(taskId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      commentId,
      comment,
    }: {
      commentId: string;
      comment: string;
    }) => updateTaskComment(taskId, commentId, comment),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["task-comments", taskId] });
    },
  });
}

export function useDeleteComment(taskId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (commentId: string) => deleteTaskComment(taskId, commentId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["task-comments", taskId] });
      qc.invalidateQueries({ queryKey: ["task", taskId] });
    },
  });
}

export function useUploadAttachment(taskId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      file,
      attachmentType = "FILE",
    }: {
      file: File;
      attachmentType?: AttachmentType;
    }) => uploadTaskAttachment(taskId, file, attachmentType),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["task", taskId] });
      qc.invalidateQueries({ queryKey: ["task-review", taskId] });
    },
  });
}

export function useDeleteAttachment(taskId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (attachmentId: string) =>
      deleteTaskAttachment(taskId, attachmentId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["task", taskId] });
      qc.invalidateQueries({ queryKey: ["task-review", taskId] });
    },
  });
}

export function useCreateLink(taskId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ title, url }: { title: string; url: string }) =>
      createTaskLink(taskId, title, url),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["task", taskId] });
      qc.invalidateQueries({ queryKey: ["task-review", taskId] });
    },
  });
}

/** Refreshes everything a change of review state touches, on the task page and the subtask page alike. */
/** Refreshes everything a review change moves: the task, its designs, obligations, counts and the dashboard. */
export function refreshReview(qc: QueryClient, taskId: string) {
  qc.invalidateQueries({ queryKey: ["task", taskId] });
  qc.invalidateQueries({ queryKey: ["task-review", taskId] });
  // Keyed by parent and subtask, and the parent is not known here.
  qc.invalidateQueries({ queryKey: ["subtask"] });
  qc.invalidateQueries({ queryKey: ["design-deliverables", taskId] });
  // A subtask's design has one history, read from its own page and from the parent's.
  qc.invalidateQueries({ queryKey: ["work-history"] });
  // The sidebar, the Approvals page and the task indicators all count the same obligations.
  qc.invalidateQueries({ queryKey: ["approval-obligations"] });
  qc.invalidateQueries({ queryKey: ["task-reviews"] });
  qc.invalidateQueries({ queryKey: ["approvals"] });
  qc.invalidateQueries({ queryKey: DASHBOARD_KEY });
}

export function useUpdateTask(taskId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateTaskPayload) => updateTask(taskId, payload),
    onSuccess: () => refreshReview(qc, taskId),
  });
}

export function useSubmitForReview(taskId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => submitTaskForReview(taskId),
    onSuccess: () => refreshReview(qc, taskId),
  });
}

export function useApproveTask(taskId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (remark?: string) => approveTask(taskId, remark),
    onSuccess: () => refreshReview(qc, taskId),
  });
}

export function useRejectTask(taskId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (reason: string) => rejectTask(taskId, reason),
    onSuccess: () => refreshReview(qc, taskId),
  });
}

export function useCreateSubtask(taskId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateSubtaskPayload) =>
      createSubtask(taskId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["task", taskId] });
      qc.invalidateQueries({ queryKey: ["subtasks", taskId] });
      qc.invalidateQueries({ queryKey: ["tasks"] });
    },
  });
}

export function useSubtaskList(taskId: string | null) {
  return useQuery({
    queryKey: ["subtasks", taskId],
    queryFn: async () => {
      if (!taskId) throw new Error("Task ID is required");
      return listSubtasks(taskId);
    },
    enabled: !!taskId,
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });
}

export function useSubtaskById(
  taskId: string | null,
  subtaskId: string | null,
) {
  return useQuery({
    queryKey: ["subtask", taskId, subtaskId],
    queryFn: async () => {
      if (!taskId || !subtaskId) throw new Error("Task ID is required");
      return getSubtaskById(taskId, subtaskId);
    },
    enabled: !!taskId && !!subtaskId,
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });
}

export function useUpdateSubtask(taskId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      subtaskId,
      payload,
    }: {
      subtaskId: string;
      payload: SubtaskUpdatePayload;
    }) => updateSubtask(taskId, subtaskId, payload),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: ["task", taskId] });
      qc.invalidateQueries({ queryKey: ["subtasks", taskId] });
      qc.invalidateQueries({
        queryKey: ["subtask", taskId, variables.subtaskId],
      });
      qc.invalidateQueries({ queryKey: ["tasks"] });
    },
  });
}

export function useDeleteSubtask(taskId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (subtaskId: string) => deleteSubtask(taskId, subtaskId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["task", taskId] });
      qc.invalidateQueries({ queryKey: ["subtasks", taskId] });
      qc.invalidateQueries({ queryKey: ["tasks"] });
    },
  });
}
