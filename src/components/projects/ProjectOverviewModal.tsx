"use client";

import { useRouter } from "next/navigation";
import { openableRowProps } from "@/lib/row-navigation";
import { liftClasses, rowSeparatorClasses, tableRowClasses } from "@/lib/row-styles";
import { shownProjectStatus } from "@/lib/project-lifecycle";
import {
  AlertCircle,
  Calendar,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  Circle,
  Clock,
  Loader2,
  User,
  X,
} from "lucide-react";
import { displayStatus, lifecycleProgress } from "@/lib/task-lifecycle";
import { useCallback, useEffect, useState } from "react";
import { getProjectById } from "@/services/project.service";
import { getTasks, listSubtasks } from "@/services/task.service";
import type { ProjectDetail } from "@/types/project";
import type { TaskListItem, TaskSubtask } from "@/types/task";
import Badge from "@/components/ui/Badge";
import Progress from "@/components/ui/Progress";

interface ProjectOverviewModalProps {
  open: boolean;
  projectId: string | null;
  onClose: () => void;
}

const priorityVariant: Record<string, "high" | "medium" | "low"> = {
  HIGH: "high",
  MEDIUM: "medium",
  LOW: "low",
  high: "high",
  medium: "medium",
  low: "low",
};

const statusVariant: Record<string, "success" | "warning" | "danger" | "info"> = {
  ACTIVE: "success",
  ON_HOLD: "info",
  DELAYED: "danger",
  COMPLETED: "success",
};

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "N/A";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "N/A";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function ProjectOverviewModal({
  open,
  projectId,
  onClose,
}: ProjectOverviewModalProps) {
  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [tasks, setTasks] = useState<TaskListItem[]>([]);
  const [subtasksMap, setSubtasksMap] = useState<Record<string, TaskSubtask[]>>(
    {},
  );
  const [expandedTasks, setExpandedTasks] = useState<Set<string>>(new Set());
  const [loadingProject, setLoadingProject] = useState(false);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [loadingSubtasks, setLoadingSubtasks] = useState<Set<string>>(
    new Set(),
  );
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async (pid: string) => {
    setLoadingProject(true);
    setLoadingTasks(true);
    setError(null);
    setProject(null);
    setTasks([]);
    setSubtasksMap({});
    setExpandedTasks(new Set());

    try {
      const [projRes, tasksRes] = await Promise.all([
        getProjectById(pid),
        getTasks({ projectId: pid, limit: 100 }),
      ]);

      if (projRes.data) setProject(projRes.data);
      if (tasksRes.data) setTasks(tasksRes.data.tasks);
    } catch (err: unknown) {
      const apiErr = err as { message?: string };
      setError(apiErr?.message || "Failed to load project data.");
    } finally {
      setLoadingProject(false);
      setLoadingTasks(false);
    }
  }, []);

  useEffect(() => {
    if (open && projectId) {
      fetchData(projectId);
    }
  }, [open, projectId, fetchData]);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  const toggleExpand = async (taskId: string) => {
    setExpandedTasks((prev) => {
      const next = new Set(prev);
      if (next.has(taskId)) {
        next.delete(taskId);
        return next;
      }
      next.add(taskId);

      if (!subtasksMap[taskId]) {
        setLoadingSubtasks((s) => new Set(s).add(taskId));
        listSubtasks(taskId)
          .then((res) => {
            if (res.data) {
              setSubtasksMap((m) => ({ ...m, [taskId]: res.data! }));
            }
          })
          .catch(() => {
            setSubtasksMap((m) => ({ ...m, [taskId]: [] }));
          })
          .finally(() => {
            setLoadingSubtasks((s) => {
              const next = new Set(s);
              next.delete(taskId);
              return next;
            });
          });
      }

      return next;
    });
  };

  if (!open) return null;

  const isLoading = loadingProject || loadingTasks;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <button
        type="button"
        className="absolute inset-0 h-full w-full bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-label="Close modal"
      />

      <div
        role="dialog"
        aria-modal="true"
        className="relative flex h-[85vh] w-[1000px] max-w-[95vw] flex-col rounded-2xl bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-150"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E5E7EB] px-6 py-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#6B7280]">
              Projects / Project Overview
            </p>
            <h2 className="mt-1 text-lg font-semibold text-[#111827]">
              {project?.name || (loadingProject ? "Loading..." : "Project")}
            </h2>
            {project?.description && (
              <p className="mt-0.5 text-[13px] text-[#6B7280] line-clamp-1">
                {project.description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#6B7280] transition-colors hover:bg-gray-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-[#080D69]" />
              <p className="mt-3 text-sm text-[#6B7280]">
                Loading project data...
              </p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-20">
              <AlertCircle className="h-8 w-8 text-[#EF4444]" />
              <p className="mt-3 text-sm font-medium text-[#EF4444]">
                {error}
              </p>
              <button
                type="button"
                onClick={() => projectId && fetchData(projectId)}
                className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#374151] hover:bg-gray-50 transition-colors"
              >
                Retry
              </button>
            </div>
          ) : project ? (
            <div className="p-6">
              {/* Project Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4">
                <SummaryItem
                  label="Manager"
                  value={project.manager?.name || "Unassigned"}
                  icon={<User className="h-3.5 w-3.5 text-[#6B7280]" />}
                />
                <SummaryItem
                  label="Start Date"
                  value={formatDate(project.startDate)}
                  icon={<Calendar className="h-3.5 w-3.5 text-[#6B7280]" />}
                />
                <SummaryItem
                  label="End Date"
                  value={formatDate(project.endDate)}
                  icon={<Calendar className="h-3.5 w-3.5 text-[#6B7280]" />}
                />
                <SummaryItem
                  label="Deadline"
                  value={formatDate(project.deadline)}
                  icon={<Clock className="h-3.5 w-3.5 text-[#6B7280]" />}
                />
                <SummaryItem
                  label="Priority"
                  value={
                    <Badge
                      variant={priorityVariant[project.priority] || "low"}
                    >
                      {project.priority.charAt(0) +
                        project.priority.slice(1).toLowerCase()}
                    </Badge>
                  }
                />
                <SummaryItem
                  label="Status"
                  value={
                    <Badge
                      variant={statusVariant[shownProjectStatus(project.status, project.lifecycle)] || "info"}
                    >
                      {shownProjectStatus(project.status, project.lifecycle).replace(/_/g, " ")}
                    </Badge>
                  }
                />
                <SummaryItem
                  label="Department"
                  value={project.department?.name || "N/A"}
                />
              </div>

              {/* Task List */}
              <div className="mt-6">
                <h3 className="mb-3 text-sm font-semibold text-[#111827]">
                  Tasks ({tasks.length})
                </h3>

                {tasks.length === 0 ? (
                  <div className="rounded-xl border border-[#E5E7EB] py-12 text-center">
                    <Circle className="mx-auto h-8 w-8 text-[#D9DBEA]" />
                    <p className="mt-2 text-sm font-medium text-[#6B7280]">
                      No tasks found
                    </p>
                    <p className="mt-1 text-xs text-[#9CA3AF]">
                      This project has no tasks yet.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-hidden rounded-xl border border-[#E5E7EB] pb-1.5">
                    <table className="w-full border-separate border-spacing-0">
                      <thead>
                        <tr className="bg-[#F9FAFB]">
                          <th className="px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                            #
                          </th>
                          <th className="px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                            Task Name
                          </th>
                          <th className="px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                            Assignee
                          </th>
                          <th className="px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                            Status
                          </th>
                          <th className="px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                            Progress
                          </th>
                          <th className="px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                            Priority
                          </th>
                          <th className="px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                            Due Date
                          </th>
                          <th className="px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                            Action
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {tasks.map((task, idx) => (
                          <TaskRow
                            key={task.id}
                            task={task}
                            index={idx + 1}
                            expanded={expandedTasks.has(task.id)}
                            onToggle={() => toggleExpand(task.id)}
                            subtasks={subtasksMap[task.id]}
                            subtasksLoading={loadingSubtasks.has(task.id)}
                          />
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function SummaryItem({
  label,
  value,
  icon,
}: {
  label: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <div>
      <p className="text-[11px] font-medium uppercase tracking-wider text-[#6B7280]">
        {label}
      </p>
      <div className="mt-1 flex items-center gap-1.5">
        {icon}
        <span className="text-[13px] font-medium text-[#374151]">{value}</span>
      </div>
    </div>
  );
}

function TaskRow({
  task,
  index,
  expanded,
  onToggle,
  subtasks,
  subtasksLoading,
}: {
  task: TaskListItem;
  index: number;
  expanded: boolean;
  onToggle: () => void;
  subtasks?: TaskSubtask[];
  subtasksLoading: boolean;
}) {
  const router = useRouter();
  return (
    <>
      <tr className={tableRowClasses} {...openableRowProps(() => router.push(`/tasks/${task.id}`))}>
        <td className={`${rowSeparatorClasses} px-4 py-3 text-[13px] text-[#6B7280]`}>{index}</td>
        <td className={`${rowSeparatorClasses} px-4 py-3`}>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggle}
              className="flex h-4 w-4 items-center justify-center text-[#6B7280] hover:text-[#374151]"
            >
              {expanded ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
            </button>
            <span className="text-[13px] font-medium text-[#111827]">
              {task.title}
            </span>
            {task.subtaskCount > 0 && (
              <span className="rounded-full bg-[#E5E7EB] px-1.5 py-0.5 text-[10px] font-medium text-[#6B7280]">
                {task.completedSubtasks}/{task.subtaskCount}
              </span>
            )}
          </div>
        </td>
        <td className={`${rowSeparatorClasses} px-4 py-3 text-[13px] text-[#374151]`}>
          {task.assignee?.name || (
            <span className="text-[#9CA3AF]">Unassigned</span>
          )}
        </td>
        <td className={`${rowSeparatorClasses} px-4 py-3`}>
          <span
            className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium"
            style={{
              backgroundColor: (displayStatus(task) ?? task.status).color + "1A",
              color: (displayStatus(task) ?? task.status).color,
            }}
          >
            {(displayStatus(task) ?? task.status).name}
          </span>
        </td>
        <td className={`${rowSeparatorClasses} px-4 py-3`}>
          <div className="flex items-center gap-2">
            <Progress
              value={lifecycleProgress(task)}
              className="h-[6px] w-16 rounded-full bg-[#E5E7EB]"
            />
            <span className="text-[11px] text-[#6B7280]">{lifecycleProgress(task)}%</span>
          </div>
        </td>
        <td className={`${rowSeparatorClasses} px-4 py-3`}>
          <Badge variant={priorityVariant[task.priority] || "low"}>
            {task.priority.charAt(0) + task.priority.slice(1).toLowerCase()}
          </Badge>
        </td>
        <td className={`${rowSeparatorClasses} px-4 py-3 text-[13px] text-[#374151]`}>
          {formatDate(task.deadline)}
        </td>
        <td className={`${rowSeparatorClasses} px-4 py-3`}>
          <a
            href={`/tasks/${task.id}`}
            className="text-[13px] font-medium text-[#080D69] underline-offset-2 hover:underline"
          >
            View
          </a>
        </td>
      </tr>

      {expanded && (
        <tr>
          <td colSpan={8} className="bg-[#FAFBFC] px-4 py-0">
            {subtasksLoading ? (
              <div className="flex items-center gap-2 py-3 pl-8">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#6B7280]" />
                <span className="text-xs text-[#6B7280]">
                  Loading subtasks...
                </span>
              </div>
            ) : subtasks && subtasks.length > 0 ? (
              <div className="py-2 pl-6">
                {subtasks.map((st) => (
                  <div
                    key={st.id}
                    className={`flex items-center gap-3 border-b border-[#E5E7EB] py-2 pl-4 pr-2 last:border-b-0 ${liftClasses}`}
                    {...openableRowProps(() => router.push(`/tasks/${task.id}/subtasks/${st.id}`))}
                  >
                    {st.completed ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#22C55E]" />
                    ) : (
                      <Circle className="h-3.5 w-3.5 shrink-0 text-[#D1D5DB]" />
                    )}
                    <span
                      className={`text-[13px] ${
                        st.completed
                          ? "text-[#6B7280] line-through"
                          : "text-[#374151]"
                      }`}
                    >
                      {st.title}
                    </span>
                    {st.assignee?.name && (
                      <span className="ml-auto text-[11px] text-[#9CA3AF]">
                        {st.assignee.name}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-3 pl-8">
                <p className="text-xs text-[#9CA3AF]">No subtasks</p>
              </div>
            )}
          </td>
        </tr>
      )}
    </>
  );
}
