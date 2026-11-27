"use client";

import {
  Calendar,
  Check,
  Circle,
  Eye,
  Loader2,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { displayStatus, lifecycleProgress } from "@/lib/task-lifecycle";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import DeleteConfirmationModal from "@/components/shared/DeleteConfirmationModal";
import TaskFormModal, {
  type TaskFormData,
} from "@/components/tasks/TaskFormModal";
import TaskProgressBar from "@/components/tasks/TaskProgressBar";
import Avatar from "@/components/ui/Avatar";
import Card from "@/components/ui/Card";
import {
  useCreateSubtask,
  useDeleteSubtask,
  useSubtaskById,
  useSubtaskList,
  useUpdateSubtask,
} from "@/hooks/use-task-review";
import { useTaskStatuses } from "@/hooks/use-task-statuses";
import { authFetch } from "@/lib/utils";
import type { TaskPermissions, TaskPriority } from "@/types/task";
import { shouldOpenFromRowClick, shouldOpenFromRowKey } from "@/lib/row-navigation";

function getErrorMessage(err: unknown): string {
  const e = err as { message?: string; errors?: string[] } | null;
  return (
    e?.message || e?.errors?.[0] || "Something went wrong. Please try again."
  );
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function StatusBadge({ status }: { status: { name: string; color: string } }) {
  return (
    <span
      className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium"
      style={{
        backgroundColor: `${status.color}1A`,
        color: status.color,
      }}
    >
      {status.name}
    </span>
  );
}

function formatDeadline(deadline: string): string {
  const d = new Date(deadline);
  return d.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

type SubtaskModalState =
  | { mode: "create" }
  | { mode: "edit"; subtaskId: string }
  | null;

export default function SubtasksCard({
  taskId,
  parentProjectId,
  parentProjectName,
  permissions,
}: {
  taskId: string;
  parentProjectId: string;
  parentProjectName: string;
  permissions: TaskPermissions;
}) {
  const router = useRouter();
  const statuses = useTaskStatuses();
  const { data: listData, isLoading, error } = useSubtaskList(taskId);
  const createMutation = useCreateSubtask(taskId);
  const updateMutation = useUpdateSubtask(taskId);
  const deleteMutation = useDeleteSubtask(taskId);

  const subtasks = listData?.data ?? [];

  const [modal, setModal] = useState<SubtaskModalState>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const editSubtaskId = modal?.mode === "edit" ? modal.subtaskId : null;
  const { data: editData } = useSubtaskById(taskId, editSubtaskId);
  const editingTask = editData?.data;

  const completedCount = subtasks.filter((s) => s.completed).length;
  const canManage = permissions.canEdit;
  // The task's assignee may also split it into subtasks and hand them to people on the project.
  const canAdd = canManage || permissions.canAddSubtasks === true;
  const [assignees, setAssignees] = useState<{ id: string; name: string }[] | undefined>();

  useEffect(() => {
    if (!canAdd) return;
    let cancelled = false;
    authFetch(`/tasks/${taskId}/subtask-assignees`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (cancelled || !json?.data) return;
        setAssignees(
          (json.data as { id: number; name: string }[]).map((p) => ({
            id: String(p.id),
            name: p.name,
          })),
        );
      })
      .catch(() => {
        // Falls back to the usual list.
      });
    return () => {
      cancelled = true;
    };
  }, [canAdd, taskId]);

  const initialValues = useMemo<Partial<TaskFormData> | undefined>(() => {
    if (!editingTask) return undefined;
    return {
      title: editingTask.title,
      description: editingTask.description ?? "",
      projectId: editingTask.projectId,
      assigneeId: editingTask.assigneeId ? String(editingTask.assigneeId) : "",
      priority: editingTask.priority,
      deadline: editingTask.deadline ?? "",
      statusId: editingTask.statusId,
    };
  }, [editingTask]);

  const modalStatuses = useMemo(() => {
    const list = statuses.map((s) => ({ id: s.id, name: s.name }));
    if (editingTask && !list.some((s) => s.id === editingTask.statusId)) {
      list.push({
        id: editingTask.statusId,
        name: editingTask.taskStatus?.name ?? "Current",
      });
    }
    return list;
  }, [statuses, editingTask]);

  async function handleSubmit(data: TaskFormData) {
    const base = {
      title: data.title,
      priority: data.priority as TaskPriority,
      deadline: data.deadline || null,
      assigneeId: data.assigneeId ? Number(data.assigneeId) : null,
    };
    if (modal?.mode === "edit" && editSubtaskId) {
      await updateMutation.mutateAsync({
        subtaskId: editSubtaskId,
        payload: {
          ...base,
          description: data.description || null,
          statusId: data.statusId,
        },
      });
    } else {
      await createMutation.mutateAsync({
        ...base,
        description: data.description || undefined,
      });
    }
    setModal(null);
  }

  async function confirmDelete() {
    if (!deleteId) return;
    try {
      await deleteMutation.mutateAsync(deleteId);
      setDeleteId(null);
    } catch (err) {
      setDeleteError(getErrorMessage(err));
    }
  }

  const deletingSubtask = subtasks.find((s) => s.id === deleteId);

  return (
    <>
      <Card className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#080D69]">Subtasks</h3>
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-medium text-[#5F6799]">
              {completedCount}/{subtasks.length} done
            </span>
            {canAdd && (
              <button
                type="button"
                onClick={() => setModal({ mode: "create" })}
                className="flex h-7 items-center gap-1 rounded-md bg-[#030526] px-2.5 text-[11px] font-medium text-white hover:bg-[#0a0f3a] transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Subtask
              </button>
            )}
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center gap-2 py-4 text-xs text-[#9CA3AF]">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading subtasks...
          </div>
        ) : subtasks.length === 0 ? (
          <p className="text-xs text-[#9CA3AF]">No subtasks yet.</p>
        ) : (
          <div className="space-y-2">
            {subtasks.map((st) => (
              <div
                key={st.id}
                tabIndex={0}
                onClick={(event) => {
                  if (shouldOpenFromRowClick({ target: event.target, row: event.currentTarget })) {
                    router.push(`/tasks/${taskId}/subtasks/${st.id}`);
                  }
                }}
                onKeyDown={(event) => {
                  if (shouldOpenFromRowKey({ key: event.key, target: event.target, row: event.currentTarget })) {
                    event.preventDefault();
                    router.push(`/tasks/${taskId}/subtasks/${st.id}`);
                  }
                }}
                className="cursor-pointer rounded-lg border border-[#EEF0FA] bg-[#FAFBFC] px-3 py-2.5 transition-colors hover:border-[#D9DBEA] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#5665F8]"
              >
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="shrink-0"
                    title={
                      st.completed
                        ? "Completed via review"
                        : "Awaiting completion"
                    }
                  >
                    {st.completed ? (
                      <Check className="h-4 w-4 text-[#22C55E]" />
                    ) : (
                      <Circle className="h-4 w-4 text-[#9CA3AF]" />
                    )}
                  </span>
                  <span
                    className={
                      st.completed
                        ? "flex-1 min-w-0 truncate text-[13px] text-[#9CA3AF] line-through"
                        : "flex-1 min-w-0 truncate text-[13px] text-[#374151]"
                    }
                    title={st.title}
                  >
                    {st.title}
                  </span>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        router.push(`/tasks/${taskId}/subtasks/${st.id}`)
                      }
                      title="View"
                      className="flex h-7 w-7 items-center justify-center rounded-md text-[#9CA3AF] hover:bg-gray-100 hover:text-[#5F6799] transition-colors"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                    {canManage && (
                      <button
                        type="button"
                        onClick={() =>
                          setModal({ mode: "edit", subtaskId: st.id })
                        }
                        title="Edit"
                        className="flex h-7 w-7 items-center justify-center rounded-md text-[#9CA3AF] hover:bg-gray-100 hover:text-[#5F6799] transition-colors"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {canManage && (
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteError(null);
                          setDeleteId(st.id);
                        }}
                        title="Delete"
                        className="flex h-7 w-7 items-center justify-center rounded-md text-[#EF4444] hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 pl-6">
                  {st.assignee ? (
                    <div className="flex items-center gap-1.5">
                      <Avatar
                        initials={getInitials(st.assignee.name)}
                        size="sm"
                      />
                      <span className="text-[11px] text-[#6B7280]">
                        {st.assignee.name}
                      </span>
                    </div>
                  ) : (
                    <span className="text-[11px] italic text-[#9CA3AF]">
                      Unassigned
                    </span>
                  )}
                  {st.status && <StatusBadge status={displayStatus(st) ?? st.status} />}
                  <TaskProgressBar
                    value={lifecycleProgress(st)}
                    className="scale-[0.8] origin-left"
                  />
                  {st.deadline && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#6B7280]">
                      <Calendar className="h-3 w-3" />
                      {formatDeadline(st.deadline)}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {error && (
          <div className="mt-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[12px] font-medium text-[#DC2626]">
            {getErrorMessage(error)}
          </div>
        )}

        <TaskFormModal
          open={modal !== null}
          mode={modal?.mode === "edit" ? "edit" : "create"}
          type="subtask"
          onClose={() => setModal(null)}
          onSubmit={handleSubmit}
          initialValues={initialValues}
          selectedProjectId={parentProjectId}
          projects={[{ id: parentProjectId, name: parentProjectName }]}
          statuses={modalStatuses}
          assignees={assignees}
        />
      </Card>

      <DeleteConfirmationModal
        open={deleteId !== null}
        title="Delete Subtask?"
        description={`Are you sure you want to delete "${deletingSubtask?.title ?? ""}"? This action cannot be undone.`}
        warningItems={[
          "Remove this subtask permanently",
          "Delete subtask comments",
          "Delete subtask attachments metadata",
          "Delete subtask activity history",
        ]}
        confirmText="Delete Subtask"
        confirmLoadingText="Deleting..."
        isLoading={deleteMutation.isPending}
        error={deleteError}
        onConfirm={confirmDelete}
        onCancel={() => {
          if (!deleteMutation.isPending) setDeleteId(null);
        }}
        onResetError={() => setDeleteError(null)}
      />
    </>
  );
}
