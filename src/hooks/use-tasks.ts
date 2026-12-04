"use client";

import { useRefreshOnReturn } from "@/hooks/use-refresh-on-return";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { pageWithin } from "@/lib/project-lifecycle";
import { HIERARCHY_QUERY, subtaskFilterKey } from "@/lib/task-hierarchy";
import { REVISION_KEY, taskListQuery, type TaskListCounts, type TaskTab } from "@/lib/task-list";
import { getTasks } from "@/services/task.service";
import { taskListLocation, taskListSearch } from "@/lib/task-list-location";
import type {
  TaskListItem,
  TaskStatusInfo,
  TaskSummary,
} from "@/types/task";

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debouncedValue;
}

export function useTasks(initialLimit = 20) {
  const [tasks, setTasks] = useState<TaskListItem[]>([]);
  const [counts, setCounts] = useState<TaskListCounts | null>(null);
  const [tab, setTab] = useState<TaskTab>("ongoing");
  // The filters behind the rows on screen, so that matches are opened when their results arrive, not before.
  const [filterKey, setFilterKey] = useState<string | null>(null);
  // Only the latest request may fill the list, so a slow answer for another tab cannot replace it.
  const latestRequest = useRef(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [limit] = useState(initialLimit);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [projectFilter, setProjectFilter] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [assigneeFilter, setAssigneeFilter] = useState("");
  const [needsMyReview, setNeedsMyReview] = useState(false);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const debouncedSearch = useDebounce(search, 500);
  const [locationReady, setLocationReady] = useState(false);

  useEffect(() => {
    const restore = () => {
      const state = taskListLocation(new URLSearchParams(window.location.search));
      setTab(state.tab); setPage(state.page); setSearch(state.search);
      setStatusFilter(state.statusFilter); setPriorityFilter(state.priorityFilter);
      setProjectFilter(state.projectFilter); setDepartmentFilter(state.departmentFilter);
      setAssigneeFilter(state.assigneeFilter); setNeedsMyReview(state.needsMyReview);
      setLocationReady(true);
    };
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);

  useEffect(() => {
    if (!locationReady) return;
    const query = taskListSearch(new URLSearchParams(window.location.search), {
      tab, page, search, statusFilter, priorityFilter, projectFilter, departmentFilter, assigneeFilter, needsMyReview,
    });
    const url = `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`;
    if (url !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
      window.history.replaceState(window.history.state, "", url);
    }
  }, [locationReady, tab, page, search, statusFilter, priorityFilter, projectFilter, departmentFilter, assigneeFilter, needsMyReview]);

  const fetchData = useCallback(async () => {
    if (!locationReady || search !== debouncedSearch) return;
    const request = ++latestRequest.current;
    setLoading(true);
    setError(null);
    try {
      const res = await getTasks({
        page,
        limit,
        search: debouncedSearch || undefined,
        ...HIERARCHY_QUERY,
        ...taskListQuery(tab, statusFilter),
        priority: priorityFilter || undefined,
        projectId: projectFilter || undefined,
        departmentId: departmentFilter ? Number(departmentFilter) : undefined,
        assigneeId: assigneeFilter ? Number(assigneeFilter) : undefined,
        needsMyReview: needsMyReview || undefined,
      });
      if (request !== latestRequest.current) return;
      if (res.data) {
        const pages = res.data.pagination.totalPages;
        setPage((current) => pageWithin(current, pages));
        setCounts(res.data.counts ?? null);
        setFilterKey(
          subtaskFilterKey({
            search: debouncedSearch,
            priority: priorityFilter,
            departmentId: departmentFilter,
            assigneeId: assigneeFilter,
            status: statusFilter,
          }),
        );
        setTasks(res.data.tasks);
        setTotal(res.data.pagination.total);
        setTotalPages(res.data.pagination.totalPages);
      }
    } catch (err: unknown) {
      if (request !== latestRequest.current) return;
      console.error("Failed to fetch tasks:", err);
      const apiErr = err as { message?: string };
      setError(apiErr?.message || "Unable to load tasks.");
    } finally {
      if (request === latestRequest.current) setLoading(false);
    }
  }, [
    locationReady,
    search,
    page,
    limit,
    debouncedSearch,
    tab,
    statusFilter,
    priorityFilter,
    projectFilter,
    departmentFilter,
    assigneeFilter,
    needsMyReview,
  ]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Show changes made meanwhile when the person comes back to the page.
  useRefreshOnReturn(fetchData);

  // The cards and filters come from the server's counts over every matching task, never from the page shown.
  const summary = useMemo<TaskSummary>(
    () => ({
      totalTasks: counts?.total ?? 0,
      inProgressTasks: counts?.ongoing ?? 0,
      overdueTasks: counts?.overdue ?? 0,
      completedTasks: counts?.completed ?? 0,
    }),
    [counts],
  );

  // The statuses seen across all matching tasks, for the task form when the organization's list is unavailable.
  const allStatuses = useMemo<TaskStatusInfo[]>(
    () =>
      (counts?.statuses ?? [])
        .filter((s) => s.id !== REVISION_KEY)
        .map((s) => ({ id: s.id, name: s.name, color: s.color, isCompleted: s.completed })),
    [counts],
  );

  const resetPage = (setter: (v: string) => void) => (value: string) => {
    setter(value);
    setPage(1);
  };

  return {
    tasks,
    allStatuses,
    counts,
    filterKey,
    tab,
    setTab: (next: TaskTab) => {
      setTab(next);
      setStatusFilter("All");
      setPage(1);
    },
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
    priorityFilter,
    setPriorityFilter: resetPage(setPriorityFilter),
    projectFilter,
    setProjectFilter: resetPage(setProjectFilter),
    departmentFilter,
    setDepartmentFilter: resetPage(setDepartmentFilter),
    assigneeFilter,
    setAssigneeFilter: resetPage(setAssigneeFilter),
    needsMyReview,
    setNeedsMyReview: (value: boolean) => {
      setNeedsMyReview(value);
      setPage(1);
    },
    refetch: fetchData,
  };
}
