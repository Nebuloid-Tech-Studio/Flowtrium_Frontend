"use client";

import { useRefreshOnReturn } from "@/hooks/use-refresh-on-return";
import { useCallback, useEffect, useMemo, useState } from "react";
import { getTasks } from "@/services/task.service";
import type {
  TaskListItem,
  TaskStatusInfo,
  TaskSummary,
  TaskType,
} from "@/types/task";

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debouncedValue;
}

const COMPLETED_STATUS_NAMES = ["completed", "done", "complete"];

function isCompletedStatus(status: TaskStatusInfo): boolean {
  return COMPLETED_STATUS_NAMES.includes(status.name.toLowerCase());
}

export function useTasks(initialLimit = 20) {
  const [tasks, setTasks] = useState<TaskListItem[]>([]);
  const [allStatuses, setAllStatuses] = useState<TaskStatusInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [limit] = useState(initialLimit);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState<TaskType | "ALL">("TASK");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [projectFilter, setProjectFilter] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [assigneeFilter, setAssigneeFilter] = useState("");
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const debouncedSearch = useDebounce(search, 500);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getTasks({
        page,
        limit,
        search: debouncedSearch || undefined,
        type: typeFilter,
        statusId: statusFilter === "All" ? undefined : statusFilter,
        priority: priorityFilter || undefined,
        projectId: projectFilter || undefined,
        departmentId: departmentFilter ? Number(departmentFilter) : undefined,
        assigneeId: assigneeFilter ? Number(assigneeFilter) : undefined,
      });
      if (res.data) {
        setTasks(res.data.tasks);
        setTotal(res.data.pagination.total);
        setTotalPages(res.data.pagination.totalPages);
        setAllStatuses((prev) => {
          const map = new Map<string, TaskStatusInfo>(
            prev.map((s) => [s.id, s]),
          );
          const data = res.data;
          if (data) {
            for (const task of data.tasks) {
              map.set(task.status.id, task.status);
            }
          }
          return Array.from(map.values());
        });
      }
    } catch (err: unknown) {
      console.error("Failed to fetch tasks:", err);
      const apiErr = err as { message?: string };
      setError(apiErr?.message || "Unable to load tasks.");
    } finally {
      setLoading(false);
    }
  }, [
    page,
    limit,
    debouncedSearch,
    statusFilter,
    typeFilter,
    priorityFilter,
    projectFilter,
    departmentFilter,
    assigneeFilter,
  ]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Show changes made meanwhile when the person comes back to the page.
  useRefreshOnReturn(fetchData);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const task of tasks) {
      counts[task.status.id] = (counts[task.status.id] || 0) + 1;
    }
    return counts;
  }, [tasks]);

  const summary = useMemo<TaskSummary>(() => {
    const completedTasks = tasks.filter(
      (t) => t.progress >= 100 || isCompletedStatus(t.status),
    ).length;
    const overdueTasks = tasks.filter(
      (t) =>
        t.deadline &&
        new Date(t.deadline).getTime() < Date.now() &&
        t.progress < 100,
    ).length;
    return {
      totalTasks: total,
      inProgressTasks: tasks.length - completedTasks,
      overdueTasks,
      completedTasks,
    };
  }, [tasks, total]);

  const resetPage = (setter: (v: string) => void) => (value: string) => {
    setter(value);
    setPage(1);
  };

  return {
    tasks,
    allStatuses,
    statusCounts,
    summary,
    loading,
    error,
    page,
    setPage: (p: number) => {
      setPage(p);
    },
    total,
    totalPages,
    search,
    setSearch: resetPage(setSearch),
    statusFilter,
    setStatusFilter: resetPage(setStatusFilter),
    typeFilter,
    setTypeFilter: (value: TaskType | "ALL") => {
      setTypeFilter(value);
      setPage(1);
    },
    priorityFilter,
    setPriorityFilter: resetPage(setPriorityFilter),
    projectFilter,
    setProjectFilter: resetPage(setProjectFilter),
    departmentFilter,
    setDepartmentFilter: resetPage(setDepartmentFilter),
    assigneeFilter,
    setAssigneeFilter: resetPage(setAssigneeFilter),
    refetch: fetchData,
  };
}
