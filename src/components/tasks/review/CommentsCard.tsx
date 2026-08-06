"use client";

import { useState } from "react";
import { Loader2, Send, Trash2, Pencil } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import Card from "@/components/ui/Card";
import {
  useAddComment,
  useUpdateComment,
  useDeleteComment,
} from "@/hooks/use-task-review";
import { useTaskComments } from "@/hooks/use-task-review";
import { decodeAccessToken } from "@/lib/utils";
import { formatDistanceToNow } from "@/lib/date-format";
import type { TaskComment, TaskReviewPermissions } from "@/types/task";

function getErrorMessage(err: unknown): string {
  const e = err as { message?: string; errors?: string[] } | null;
  return e?.message || e?.errors?.[0] || "Something went wrong. Please try again.";
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function CommentsCard({
  taskId,
  permissions,
}: {
  taskId: string;
  permissions: TaskReviewPermissions;
}) {
  const { data: commentsData } = useTaskComments(taskId);
  const comments: TaskComment[] = commentsData?.data || [];
  const addMutation = useAddComment(taskId);
  const updateMutation = useUpdateComment(taskId);
  const deleteMutation = useDeleteComment(taskId);

  const [newComment, setNewComment] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const currentUser = decodeAccessToken();

  function handleSubmit() {
    if (!newComment.trim()) return;
    setError(null);
    addMutation.mutate(newComment.trim(), {
      onSuccess: () => setNewComment(""),
      onError: (err) => setError(getErrorMessage(err)),
    });
  }

  function handleEdit(comment: TaskComment) {
    setEditingId(comment.id);
    setEditText(comment.comment);
  }

  function saveEdit(commentId: string) {
    if (!editText.trim()) return;
    setError(null);
    updateMutation.mutate(
      { commentId, comment: editText.trim() },
      {
        onSuccess: () => {
          setEditingId(null);
          setEditText("");
        },
        onError: (err) => setError(getErrorMessage(err)),
      },
    );
  }

  function handleDelete(commentId: string) {
    setError(null);
    deleteMutation.mutate(commentId, {
      onError: (err) => setError(getErrorMessage(err)),
    });
  }

  function canModify(comment: TaskComment): boolean {
    if (permissions.canEdit) return true;
    if (currentUser?.userId && comment.user?.id === currentUser.userId) return true;
    return false;
  }

  return (
    <Card className="p-5">
      <h3 className="mb-3 text-sm font-semibold text-[#080D69]">
        Comments ({comments.length})
      </h3>
      <div className="max-h-[300px] space-y-4 overflow-y-auto">
        {comments.map((c) => (
          <div key={c.id} className="flex gap-3">
            <Avatar
              initials={getInitials(c.user?.name || "?")}
              size="sm"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[12px] font-medium text-[#080D69]">
                  {c.user?.name || "Unknown"}
                </span>
                <span className="text-[10px] text-[#9CA3AF]">
                  {formatDistanceToNow(c.createdAt)}
                </span>
              </div>
              {editingId === c.id ? (
                <div className="mt-1 flex gap-2">
                  <input
                    type="text"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && saveEdit(c.id)}
                    disabled={updateMutation.isPending}
                    className="flex-1 rounded-md border border-[#D9DBEA] px-2 py-1 text-[12px] outline-none focus:border-[#5665F8] disabled:opacity-50"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => saveEdit(c.id)}
                    disabled={updateMutation.isPending}
                    className="text-[11px] font-medium text-[#5665F8] hover:underline disabled:opacity-50"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    disabled={updateMutation.isPending}
                    className="text-[11px] text-[#9CA3AF] hover:underline disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <p className="mt-0.5 text-[12px] text-[#374151]">
                  {c.comment}
                </p>
              )}
              {canModify(c) && editingId !== c.id && (
                <div className="mt-1 flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleEdit(c)}
                    className="flex items-center gap-1 text-[10px] text-[#9CA3AF] hover:text-[#5F6799]"
                  >
                    <Pencil className="h-2.5 w-2.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(c.id)}
                    disabled={deleteMutation.isPending}
                    className="flex items-center gap-1 text-[10px] text-[#9CA3AF] hover:text-[#EF4444] disabled:opacity-50"
                  >
                    <Trash2 className="h-2.5 w-2.5" />
                    Delete
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      {error && (
        <div className="mt-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[12px] font-medium text-[#DC2626]">
          {error}
        </div>
      )}
      {permissions.canComment && (
        <div className="mt-4 flex gap-2">
          <input
            type="text"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            placeholder="Write a comment..."
            disabled={addMutation.isPending}
            className="flex-1 rounded-lg border border-[#D9DBEA] px-3 py-2 text-[12px] outline-none focus:border-[#5665F8] placeholder:text-[#9CA3AF] disabled:opacity-50"
          />
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!newComment.trim() || addMutation.isPending}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#5665F8] text-white hover:bg-[#4754e6] disabled:opacity-50 transition-colors"
          >
            {addMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </button>
        </div>
      )}
    </Card>
  );
}
