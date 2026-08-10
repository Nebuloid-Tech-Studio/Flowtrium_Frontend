"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addTaskComment,
  approveTask,
  createSubtask,
  createTaskLink,
  deleteSubtask,
  deleteTaskAttachment,
  deleteTaskComment,
  getTaskById,
  getTaskComments,
  rejectTask,
  type SubtaskUpdatePayload,
  submitTaskForReview,
  updateSubtask,
  updateTask,
  updateTaskComment,
  uploadTaskAttachment,
} from "@/services/task.service";
import type { AttachmentType, UpdateTaskPayload } from "@/types/task";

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

export function useUpdateTask(taskId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateTaskPayload) => updateTask(taskId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["task", taskId] });
    },
  });
}

export function useSubmitForReview(taskId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => submitTaskForReview(taskId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["task", taskId] });
      qc.invalidateQueries({ queryKey: ["task-review", taskId] });
    },
  });
}

export function useApproveTask(taskId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => approveTask(taskId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["task", taskId] });
      qc.invalidateQueries({ queryKey: ["task-review", taskId] });
    },
  });
}

export function useRejectTask(taskId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (reason: string) => rejectTask(taskId, reason),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["task", taskId] });
      qc.invalidateQueries({ queryKey: ["task-review", taskId] });
    },
  });
}

export function useCreateSubtask(taskId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (title: string) => createSubtask(taskId, title),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["task", taskId] });
    },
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
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["task", taskId] });
    },
  });
}

export function useDeleteSubtask(taskId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (subtaskId: string) => deleteSubtask(taskId, subtaskId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["task", taskId] });
    },
  });
}
