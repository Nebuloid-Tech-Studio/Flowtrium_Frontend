"use client";

import { CheckCircle2 } from "lucide-react";
import { useEffect, useState } from "react";
import TaskDataTable from "@/components/tasks/TaskDataTable";
import type { TaskFormData } from "@/components/tasks/TaskFormModal";
import TaskFormModal from "@/components/tasks/TaskFormModal";
import TaskHeader from "@/components/tasks/TaskHeader";
import TaskSummaryCards from "@/components/tasks/TaskSummaryCards";
import { useCreateTask } from "@/hooks/use-create-task";
import { useTaskFilterOptions } from "@/hooks/use-task-filter-options";
import { useTasks } from "@/hooks/use-tasks";
import { decodeAccessToken } from "@/lib/utils";

export default function TasksPage() {
  const {
    tasks,
    allStatuses,
    statusCounts,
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
    setPage,
    refetch,
  } = useTasks();

  const { projects, departments, assignees } = useTaskFilterOptions();
  const { create } = useCreateTask();

  const [tokenRole, setTokenRole] = useState<string | undefined>(undefined);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createSuccess, setCreateSuccess] = useState(false);

  useEffect(() => {
    const decoded = decodeAccessToken();
    if (decoded?.role) setTokenRole(decoded.role);
  }, []);

  const canCreate = tokenRole === "OWNER" || tokenRole === "ADMIN";

  async function handleCreateTask(data: TaskFormData) {
    await create({
      projectId: data.projectId,
      payload: {
        title: data.title,
        description: data.description || undefined,
        priority: data.priority,
        deadline: data.deadline || null,
        assigneeId: data.assigneeId ? Number(data.assigneeId) : null,
      },
    });
    refetch();
    setCreateSuccess(true);
    window.setTimeout(() => setCreateSuccess(false), 3000);
  }

  return (
    <div className="space-y-[16px]">
      <TaskHeader
        canCreate={canCreate}
        onAddTask={() => setShowCreateModal(true)}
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
        statuses={allStatuses}
        statusCounts={statusCounts}
        projects={projects}
        departments={departments}
        assignees={assignees}
        projectFilter={projectFilter}
        departmentFilter={departmentFilter}
        priorityFilter={priorityFilter}
        assigneeFilter={assigneeFilter}
        canCreate={canCreate}
        onSearchChange={setSearch}
        onStatusChange={setStatusFilter}
        onProjectChange={setProjectFilter}
        onDepartmentChange={setDepartmentFilter}
        onPriorityChange={setPriorityFilter}
        onAssigneeChange={setAssigneeFilter}
        onPageChange={setPage}
        onDelete={(id) => {
          console.log("Delete task:", id);
        }}
        onEdit={(id) => {
          console.log("Edit task:", id);
        }}
        onAddTask={() => setShowCreateModal(true)}
      />
      <TaskFormModal
        open={showCreateModal}
        mode="create"
        onClose={() => setShowCreateModal(false)}
        onSubmit={handleCreateTask}
        projects={projects}
      />
      {createSuccess && (
        <div className="fixed right-5 top-5 z-[60] flex items-center gap-2 rounded-lg bg-[#030526] px-4 py-3 text-[13px] font-medium text-white shadow-lg animate-in slide-in-from-top-2 duration-150">
          <CheckCircle2 className="h-4 w-4 text-green-400" />
          Task created successfully
        </div>
      )}
    </div>
  );
}
