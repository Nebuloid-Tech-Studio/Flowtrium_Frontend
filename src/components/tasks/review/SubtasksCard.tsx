"use client";

import { useState } from "react";
import { Check, Circle, Loader2, Pencil, Plus, X } from "lucide-react";
import Card from "@/components/ui/Card";
import {
  useCreateSubtask,
  useUpdateSubtask,
  useDeleteSubtask,
} from "@/hooks/use-task-review";
import type { TaskSubtask } from "@/types/task";

function getErrorMessage(err: unknown): string {
  const e = err as { message?: string; errors?: string[] } | null;
  return e?.message || e?.errors?.[0] || "Something went wrong. Please try again.";
}

export default function SubtasksCard({
  taskId,
  subtasks,
}: {
  taskId: string;
  subtasks: TaskSubtask[];
}) {
  const createMutation = useCreateSubtask(taskId);
  const updateMutation = useUpdateSubtask(taskId);
  const deleteMutation = useDeleteSubtask(taskId);

  const [newTitle, setNewTitle] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [error, setError] = useState<string | null>(null);

  const completedCount = subtasks.filter((s) => s.completed).length;

  function handleCreate() {
    if (!newTitle.trim()) return;
    setError(null);
    createMutation.mutate(newTitle.trim(), {
      onSuccess: () => setNewTitle(""),
      onError: (err) => setError(getErrorMessage(err)),
    });
  }

  function startEdit(st: TaskSubtask) {
    setEditingId(st.id);
    setEditTitle(st.title);
  }

  function saveEdit() {
    if (!editingId) return;
    if (!editTitle.trim()) {
      setError("Subtask title cannot be empty.");
      return;
    }
    setError(null);
    updateMutation.mutate(
      { subtaskId: editingId, payload: { title: editTitle.trim() } },
      {
        onSuccess: () => {
          setEditingId(null);
          setEditTitle("");
        },
        onError: (err) => setError(getErrorMessage(err)),
      },
    );
  }

  function toggle(st: TaskSubtask) {
    updateMutation.mutate({
      subtaskId: st.id,
      payload: { completed: !st.completed },
    });
  }

  function handleDelete(st: TaskSubtask) {
    deleteMutation.mutate(st.id);
  }

  return (
    <Card className="p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[#080D69]">Subtasks</h3>
        <span className="text-[11px] font-medium text-[#5F6799]">
          {completedCount}/{subtasks.length} done
        </span>
      </div>

      {subtasks.length === 0 ? (
        <p className="text-xs text-[#9CA3AF]">No subtasks yet.</p>
      ) : (
        <div className="space-y-1.5">
          {subtasks.map((st) => (
            <div key={st.id} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggle(st)}
                disabled={updateMutation.isPending}
                title={st.completed ? "Mark incomplete" : "Mark complete"}
                className="shrink-0 disabled:opacity-50"
              >
                {st.completed ? (
                  <Check className="h-4 w-4 text-[#22C55E]" />
                ) : (
                  <Circle className="h-4 w-4 text-[#9CA3AF]" />
                )}
              </button>

              {editingId === st.id ? (
                <>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") saveEdit();
                      if (e.key === "Escape") setEditingId(null);
                    }}
                    autoFocus
                    className="flex-1 rounded-md border border-[#D9DBEA] px-2 py-1 text-[12px] outline-none focus:border-[#5665F8]"
                  />
                  <button
                    type="button"
                    onClick={saveEdit}
                    className="text-[11px] font-medium text-[#5665F8] hover:underline"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="text-[11px] text-[#9CA3AF] hover:underline"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <span
                    className={
                      st.completed
                        ? "flex-1 text-[12px] text-[#9CA3AF] line-through"
                        : "flex-1 text-[12px] text-[#374151]"
                    }
                  >
                    {st.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => startEdit(st)}
                    title="Rename"
                    className="flex h-7 w-7 items-center justify-center rounded-md text-[#9CA3AF] hover:bg-gray-100 hover:text-[#5F6799] transition-colors"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(st)}
                    title="Delete"
                    className="flex h-7 w-7 items-center justify-center rounded-md text-[#EF4444] hover:bg-red-50 transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="mt-4 flex gap-2">
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleCreate()}
          placeholder="Add a subtask..."
          className="flex-1 rounded-lg border border-[#D9DBEA] px-3 py-2 text-[12px] outline-none focus:border-[#5665F8] placeholder:text-[#9CA3AF]"
        />
        <button
          type="button"
          onClick={handleCreate}
          disabled={!newTitle.trim() || createMutation.isPending}
          className="flex h-9 items-center gap-1 rounded-lg bg-[#5665F8] px-3 text-[12px] font-medium text-white hover:bg-[#4754e6] disabled:opacity-50 transition-colors"
        >
          {createMutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          Add
        </button>
      </div>

      {error && (
        <div className="mt-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[12px] font-medium text-[#DC2626]">
          {error}
        </div>
      )}
    </Card>
  );
}