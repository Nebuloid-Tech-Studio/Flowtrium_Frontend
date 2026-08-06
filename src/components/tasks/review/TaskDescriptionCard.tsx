"use client";

import { useState } from "react";
import { Loader2, Pencil, X } from "lucide-react";
import Card from "@/components/ui/Card";
import { useUpdateTask } from "@/hooks/use-task-review";
import type { TaskReviewDetail } from "@/types/task";

function getErrorMessage(err: unknown): string {
  const e = err as { message?: string; errors?: string[] } | null;
  return e?.message || e?.errors?.[0] || "Something went wrong. Please try again.";
}

export default function TaskDescriptionCard({
  task,
}: {
  task: TaskReviewDetail;
}) {
  const updateMutation = useUpdateTask(task.id);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || "");
  const [error, setError] = useState<string | null>(null);

  function openEdit() {
    setTitle(task.title);
    setDescription(task.description || "");
    setError(null);
    setOpen(true);
  }

  function closeEdit() {
    if (updateMutation.isPending) return;
    setOpen(false);
    setError(null);
  }

  function save() {
    if (!title.trim()) {
      setError("Title is required.");
      return;
    }
    const payload: { title?: string; description?: string | null } = {};
    if (title.trim() !== task.title) payload.title = title.trim();
    if (description !== (task.description || ""))
      payload.description = description || null;
    if (Object.keys(payload).length === 0) {
      setOpen(false);
      return;
    }
    updateMutation.mutate(payload, {
      onSuccess: () => {
        setOpen(false);
        setError(null);
      },
      onError: (err) => setError(getErrorMessage(err)),
    });
  }

  return (
    <>
      <Card className="p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#080D69]">
            Task Description
          </h3>
          {task.permissions.canEdit && (
            <button
              type="button"
              onClick={openEdit}
              className="flex items-center gap-1 text-[11px] font-medium text-[#5F6799] hover:text-[#030526] transition-colors"
            >
              <Pencil className="h-3 w-3" />
              Edit Description
            </button>
          )}
        </div>
        <p className="mt-3 text-[13px] leading-relaxed text-[#5F6799]">
          {task.description || "No description provided."}
        </p>
      </Card>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <button
            type="button"
            className="absolute inset-0 h-full w-full bg-black/50 backdrop-blur-sm"
            onClick={closeEdit}
            aria-label="Close modal"
          />
          <div
            role="dialog"
            aria-modal="true"
            className="relative flex w-[520px] flex-col rounded-2xl bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-150"
          >
            <div className="flex items-center justify-between px-6 pt-6">
              <h3 className="text-lg font-bold text-[#111827]">Edit Task</h3>
              <button
                type="button"
                onClick={closeEdit}
                disabled={updateMutation.isPending}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#6B7280] transition-colors hover:bg-gray-50 disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4 px-6 py-5">
              <div>
                <label className="mb-1 block text-[13px] font-medium text-[#374151]">
                  Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-lg border border-[#D9DBEA] px-3 py-2 text-[14px] outline-none focus:border-[#5665F8]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[13px] font-medium text-[#374151]">
                  Description
                </label>
                <textarea
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full resize-none rounded-lg border border-[#D9DBEA] px-3 py-2 text-[14px] outline-none focus:border-[#5665F8]"
                />
              </div>
              {error && (
                <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] font-medium text-[#DC2626]">
                  {error}
                </div>
              )}
            </div>
            <div className="flex items-center justify-end gap-3 px-6 py-5">
              <button
                type="button"
                onClick={closeEdit}
                disabled={updateMutation.isPending}
                className="inline-flex h-10 items-center rounded-[10px] border border-[#D8DCE8] bg-white px-[18px] text-[14px] font-medium text-[#5F6799] transition-colors hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={save}
                disabled={updateMutation.isPending}
                className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-[#5665F8] px-[18px] text-[14px] font-medium text-white transition-colors hover:bg-[#4754e6] disabled:opacity-50"
              >
                {updateMutation.isPending && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                {updateMutation.isPending ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}