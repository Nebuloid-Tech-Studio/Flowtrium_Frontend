"use client";

import { useRefreshOnReturn } from "@/hooks/use-refresh-on-return";
import { useCallback, useEffect, useState } from "react";
import {
  deleteProject as deleteProjectApi,
  getProjects,
} from "@/services/project.service";
import type { BackendProject } from "@/types/project";
import type { Project } from "@/types/projects";
import { isDateOverdue, getEffectiveDeadline } from "@/lib/project-status";

const STATUS_MAP: Record<string, Project["status"]> = {
  ACTIVE: "on-track",
  ON_HOLD: "on-hold",
  DELAYED: "delayed",
  COMPLETED: "completed",
  DRAFT: "draft",
  ARCHIVED: "archived",
};

const STATUS_FILTER_MAP: Record<string, string | undefined> = {
  All: undefined,
  Active: "ACTIVE",
  "On Hold": "ON_HOLD",
  Delayed: "DELAYED",
  Completed: "COMPLETED",
  // Archived projects are asked for separately; they are hidden from every other filter.
  Archived: undefined,
};

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Resolves the display status for a project.
 *
 * Backend status is the source of truth for explicitly meaningful states
 * (COMPLETED, ON_HOLD, DELAYED). For any other status (e.g. ACTIVE), if the
 * project's deadline/endDate has passed, it is upgraded to "delayed" so the UI
 * doesn't show an overdue project as "On Track".
 */
function resolveStatus(bp: BackendProject): Project["status"] {
  const mapped = STATUS_MAP[bp.status] || "on-track";

  if (
    mapped === "completed" ||
    mapped === "on-hold" ||
    mapped === "delayed" ||
    mapped === "draft" ||
    mapped === "archived"
  ) {
    return mapped;
  }

  const effectiveDeadline = getEffectiveDeadline(bp.deadline, bp.endDate);
  if (effectiveDeadline && isDateOverdue(effectiveDeadline)) {
    return "delayed";
  }

  return mapped;
}

function mapToFrontend(bp: BackendProject): Project {
  return {
    id: bp.id,
    name: bp.name,
    type: bp.description || bp.name,
    manager: {
      id: bp.manager?.id,
      name: bp.manager?.name || "Unknown",
      initials: getInitials(bp.manager?.name || "UN"),
    },
    team: [],
    status: resolveStatus(bp),
    progress: Math.max(0, Math.min(100, bp.progress ?? 0)),
    deadline: bp.deadline || bp.endDate || "TBD",
    priority: bp.priority.toLowerCase() as Project["priority"],
    files: bp.fileCount ?? 0,
  };
}

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debouncedValue;
}

export function useProjects(initialLimit = 8) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [limit] = useState(initialLimit);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [backendProjects, setBackendProjects] = useState<BackendProject[]>([]);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);

  const debouncedSearch = useDebounce(search, 500);
  const statusParam = STATUS_FILTER_MAP[statusFilter];

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getProjects({
        page,
        limit,
        search: debouncedSearch || undefined,
        status: statusParam,
        archived: statusFilter === "Archived" ? true : undefined,
        priority: priorityFilter || undefined,
      });
      if (res.data) {
        setBackendProjects(res.data.projects);
        setProjects(res.data.projects.map(mapToFrontend));
        setTotal(res.data.pagination.total);
        setTotalPages(res.data.pagination.totalPages);
      }
    } catch (err: unknown) {
      console.error("Failed to fetch projects:", err);
      const apiErr = err as { message?: string };
      setError(apiErr?.message || "Unable to load projects.");
    } finally {
      setLoading(false);
    }
  }, [page, limit, debouncedSearch, statusParam, statusFilter, priorityFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Show changes made meanwhile when the person comes back to the page.
  useRefreshOnReturn(fetchData);

  const activeProjects = backendProjects.filter(
    (p) => p.status === "ACTIVE",
  ).length;

  const delayedProjects = backendProjects.filter((p) => {
    // A completed project is not late, however old its deadline.
    if (p.status === "COMPLETED") return false;
    if (p.status === "DELAYED") return true;
    const effectiveDeadline = getEffectiveDeadline(p.deadline, p.endDate);
    return !!effectiveDeadline && isDateOverdue(effectiveDeadline);
  }).length;

  const upcomingDeadlines = backendProjects.filter((p) => {
    if (p.status === "COMPLETED") return false;
    const effectiveDeadline = getEffectiveDeadline(p.deadline, p.endDate);
    if (!effectiveDeadline) return false;
    const days = Math.ceil(
      (new Date(effectiveDeadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24),
    );
    return days >= 0 && days <= 7;
  }).length;

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this project?")) {
      return;
    }
    try {
      await deleteProjectApi(id);
      await fetchData();
    } catch (err: unknown) {
      const apiErr = err as { message?: string };
      setError(apiErr?.message || "Failed to delete project.");
    }
  };

  const handleEdit = (id: string) => {
    setEditingProjectId(id);
  };

  const clearEditingProject = () => {
    setEditingProjectId(null);
  };

  return {
    projects,
    loading,
    error,
    page,
    setPage: (p: number) => {
      setPage(p);
    },
    total,
    totalPages,
    search,
    setSearch: (s: string) => {
      setSearch(s);
      setPage(1);
    },
    statusFilter,
    setStatusFilter: (s: string) => {
      setStatusFilter(s);
      setPage(1);
    },
    priorityFilter,
    setPriorityFilter: (p: string) => {
      setPriorityFilter(p);
      setPage(1);
    },
    activeProjects,
    delayedProjects,
    upcomingDeadlines,
    onDelete: handleDelete,
    onEdit: handleEdit,
    editingProjectId,
    clearEditingProject,
    refetch: fetchData,
  };
}
