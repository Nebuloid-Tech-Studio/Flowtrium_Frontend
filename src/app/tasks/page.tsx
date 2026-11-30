"use client";

import { CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import DeleteConfirmationModal from "@/components/shared/DeleteConfirmationModal";
import TaskDataTable from "@/components/tasks/TaskDataTable";
import type { TaskFormData } from "@/components/tasks/TaskFormModal";
import TaskFormModal from "@/components/tasks/TaskFormModal";
import TaskHeader from "@/components/tasks/TaskHeader";
import TaskSummaryCards from "@/components/tasks/TaskSummaryCards";
import { useCreateTask } from "@/hooks/use-create-task";
import { useDeleteTask } from "@/hooks/use-delete-task";
import { useTaskById } from "@/hooks/use-task-by-id";
import { useTaskCreationProjects } from "@/hooks/use-task-creation-projects";
import { useTaskFilterOptions } from "@/hooks/use-task-filter-options";
import { useTaskStatuses } from "@/hooks/use-task-statuses";
import { useTasks } from "@/hooks/use-tasks";
import { useUpdateTask } from "@/hooks/use-update-task";
import { allListedTasks } from "@/lib/task-hierarchy";
import { decodeAccessToken } from "@/lib/utils";
import type { TaskListItem } from "@/types/task";

type TaskModalState =
  | { mode: "create" }
  | { mode: "edit"; taskId: string }
  | null;

export default function TasksPage() {
  const router = useRouter();
  const {
    tasks,
    allStatuses,
    counts,
    filterKey,
    tab,
    setTab,
    summary,
    loading,
    error,
    page,
    totalPages,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    priorityFilter,
    setPriorityFilter,
    projectFilter,
    setProjectFilter,
    departmentFilter,
    setDepartmentFilter,
    assigneeFilter,
    setAssigneeFilter,
    needsMyReview,
    setNeedsMyReview,
    setPage,
    refetch,
  } = useTasks();

  const { projects, departments, assignees } = useTaskFilterOptions();
  const { create } = useCreateTask();
  const { update } = useUpdateTask();
  const {
    remove: removeTask,
    isDeleting,
    error: deleteError,
    resetError,
  } = useDeleteTask();

  const [tokenRole, setTokenRole] = useState<string | undefined>(undefined);
  const [modal, setModal] = useState<TaskModalState>(null);
  const [deleteTaskId, setDeleteTaskId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const decoded = decodeAccessToken();
    if (decoded?.role) setTokenRole(decoded.role);
  }, []);

  const canCreate = tokenRole === "OWNER" || tokenRole === "MANAGER";

  // "+ Task" in the top bar links here with ?new=1 to open the form straight away.
  useEffect(() => {
    if (!canCreate) return;
    const url = new URL(window.location.href);
    if (url.searchParams.get("new") !== "1") return;
    setModal({ mode: "create" });
    url.searchParams.delete("new");
    window.history.replaceState(null, "", url.pathname + url.search);
  }, [canCreate]);

  useEffect(() => {
    if (!canCreate) return;
    const open = () => setModal({ mode: "create" });
    window.addEventListener("flowtrium:new-task", open);
    return () => window.removeEventListener("flowtrium:new-task", open);
  }, [canCreate]);

  const mode = modal?.mode ?? "create";
  const modalOpen = modal !== null;
  const editTaskId = modal?.mode === "edit" ? modal.taskId : null;
  const isEdit = mode === "edit";

  // Subtasks sit under their parents in the list, so lookups go through all of them.
  const listedTasks = useMemo(() => allListedTasks(tasks), [tasks]);
  const deleteTask = listedTasks.find((t) => t.id === deleteTaskId);
  const deleteTaskName = deleteTask?.title ?? "";
  const isDeletingSubtask = deleteTask?.taskType === "SUBTASK";

  const { data: editTask } = useTaskById(editTaskId);
  // The filters list every project; a new task is offered only those that will accept it.
  const creation = useTaskCreationProjects(modalOpen && !isEdit);

  const initialValues = useMemo(() => {
    if (!isEdit || !editTask) return undefined;
    return {
      title: editTask.title,
      description: editTask.description ?? "",
      projectId: editTask.projectId,
      assigneeId: editTask.assigneeId ? String(editTask.assigneeId) : "",
      assigneeName: editTask.assignee?.name ?? undefined,
      priority: editTask.priority,
      deadline: editTask.deadline ?? "",
      statusId: editTask.statusId,
      estimatedHours:
        editTask.estimatedHours !== null && editTask.estimatedHours !== undefined
          ? String(editTask.estimatedHours)
          : "",
    };
  }, [isEdit, editTask]);

  const modalProjects = useMemo(() => {
    if (!isEdit || !editTask) return projects;
    const current = listedTasks.find((t) => t.id === editTask.id);
    const currentProject = current?.project;
    if (currentProject && !projects.some((p) => p.id === currentProject.id)) {
      return [
        ...projects,
        { id: currentProject.id, name: currentProject.name },
      ];
    }
    return projects;
  }, [isEdit, editTask, listedTasks, projects]);

  const orgStatuses = useTaskStatuses();
  const modalStatuses = useMemo(() => {
    const source = orgStatuses.length ? orgStatuses : allStatuses;
    // Review and completion happen through Submit / Approve / Ask for revision. Only the
    // Owner may close a task straight from this form; the server enforces the same rule.
    const list = source
      .filter((s) => {
        const name = s.name.trim().toLowerCase();
        if (name === "under review" || name === "revision required") return false;
        if (name === "completed" && tokenRole !== "OWNER") return false;
        return true;
      })
      .map((s) => ({ id: s.id, name: s.name }));
    if (isEdit && editTask) {
      if (!list.some((s) => s.id === editTask.statusId)) {
        list.push({ id: editTask.statusId, name: editTask.taskStatus.name });
      }
    }
    return list;
  }, [orgStatuses, allStatuses, isEdit, editTask, tokenRole]);

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(null), 3000);
  }

  async function handleSubmit(data: TaskFormData) {
    if (isEdit && editTaskId) {
      await update({
        taskId: editTaskId,
        payload: {
          title: data.title,
          description: data.description || null,
          priority: data.priority,
          deadline: data.deadline || null,
          assigneeId: data.assigneeId ? Number(data.assigneeId) : null,
          statusId: data.statusId,
          estimatedHours: data.estimatedHours ? Number(data.estimatedHours) : null,
        },
      });
      refetch();
      showToast("Task updated successfully");
      return;
    }
    try {
      await create({
        projectId: data.projectId,
        payload: {
          title: data.title,
          description: data.description || undefined,
          priority: data.priority,
          deadline: data.deadline || null,
          assigneeId: data.assigneeId ? Number(data.assigneeId) : null,
          estimatedHours: data.estimatedHours ? Number(data.estimatedHours) : null,
        },
      });
    } catch (err) {
      // The project may have been completed or archived while the form was open: the form shows the reason.
      void creation.refresh();
      throw err;
    }
    refetch();
    showToast("Task created successfully");
  }

  return (
    <div className="space-y-[16px]">
      <TaskHeader
        canCreate={canCreate}
        onAddTask={() => setModal({ mode: "create" })}
      />
      <TaskSummaryCards
        totalTasks={summary.totalTasks}
        inProgressTasks={summary.inProgressTasks}
        overdueTasks={summary.overdueTasks}
        completedTasks={summary.completedTasks}
      />
      <TaskDataTable
        tasks={tasks}
        loading={loading}
        error={error}
        page={page}
        totalPages={totalPages}
        search={search}
        selectedStatus={statusFilter}
        tab={tab}
        onTabChange={setTab}
        counts={counts}
        filterKey={filterKey}
        projects={projects}
        departments={departments}
        assignees={assignees}
        projectFilter={projectFilter}
        departmentFilter={departmentFilter}
        priorityFilter={priorityFilter}
        assigneeFilter={assigneeFilter}
        needsMyReview={needsMyReview}
        onNeedsMyReviewChange={setNeedsMyReview}
        canCreate={canCreate}
        onSearchChange={setSearch}
        onStatusChange={setStatusFilter}
        onProjectChange={setProjectFilter}
        onDepartmentChange={setDepartmentFilter}
        onPriorityChange={setPriorityFilter}
        onAssigneeChange={setAssigneeFilter}
        onPageChange={setPage}
        onDelete={(id) => {
          setDeleteTaskId(id);
        }}
        onEdit={(id) => {
          setModal({ mode: "edit", taskId: id });
        }}
        onView={(task: TaskListItem) => {
          if (task.taskType === "SUBTASK" && task.parentTaskId) {
            router.push(`/tasks/${task.parentTaskId}/subtasks/${task.id}`);
          } else {
            router.push(`/tasks/${task.id}`);
          }
        }}
        onAddTask={() => setModal({ mode: "create" })}
      />
      {canCreate && (
        <TaskFormModal
          open={modalOpen}
          mode={mode}
          onClose={() => setModal(null)}
          onSubmit={handleSubmit}
          initialValues={initialValues}
          projects={isEdit ? modalProjects : creation.projects}
          notice={isEdit ? null : creation.notice}
          statuses={modalStatuses}
        />
      )}

      <DeleteConfirmationModal
        open={deleteTaskId !== null}
        title={isDeletingSubtask ? "Delete Subtask?" : "Delete Task?"}
        description={`Are you sure you want to delete "${deleteTaskName}"? This action cannot be undone.`}
        warningItems={
          isDeletingSubtask
            ? [
                "Remove this subtask permanently",
                "Delete subtask comments",
                "Delete subtask attachments metadata",
                "Delete subtask activity history",
              ]
            : [
                "Remove this task permanently",
                "Delete all subtasks",
                "Delete task comments",
                "Delete task attachments metadata",
                "Delete task activity history",
              ]
        }
        confirmText={isDeletingSubtask ? "Delete Subtask" : "Delete Task"}
        confirmLoadingText="Deleting..."
        isLoading={isDeleting}
        error={deleteError}
        onConfirm={async () => {
          if (!deleteTaskId) return;
          const success = await removeTask(deleteTaskId);
          if (success) {
            setDeleteTaskId(null);
            refetch();
          }
        }}
        onCancel={() => {
          if (!isDeleting) {
            setDeleteTaskId(null);
          }
        }}
        onResetError={resetError}
      />
      {toast && (
        <div className="fixed bottom-5 right-5 z-[60] flex items-center gap-2 rounded-lg bg-[#030526] px-4 py-3 text-[13px] font-medium text-white shadow-lg animate-in slide-in-from-bottom-2 duration-150">
          <CheckCircle2 className="h-4 w-4 text-green-400" />
          {toast}
        </div>
      )}
    </div>
  );
}
