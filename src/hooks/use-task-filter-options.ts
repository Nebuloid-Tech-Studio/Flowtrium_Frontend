"use client";

import { useEffect, useState } from "react";
import { getDepartmentOptions } from "@/services/department.service";
import { getProjects } from "@/services/project.service";
import { decodeAccessToken } from "@/lib/utils";
import { getAssignableUsers } from "@/services/user.service";

export interface TaskFilterOption {
  id: string;
  name: string;
}

export interface TaskFilterOptions {
  projects: TaskFilterOption[];
  departments: TaskFilterOption[];
  assignees: TaskFilterOption[];
  loading: boolean;
}

export function useTaskFilterOptions(): TaskFilterOptions {
  const [projects, setProjects] = useState<TaskFilterOption[]>([]);
  const [departments, setDepartments] = useState<TaskFilterOption[]>([]);
  const [assignees, setAssignees] = useState<TaskFilterOption[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        // Employees have no access to the project list, so it isn't requested for them.
        const canListProjects = decodeAccessToken()?.role !== "EMPLOYEE";
        // Loaded independently: a role without access to one list still gets the others.
        const [projectRes, deptRes, userRes] = await Promise.allSettled([
          canListProjects ? getProjects({ limit: 100 }) : Promise.resolve(null),
          getDepartmentOptions(),
          getAssignableUsers(),
        ]);
        if (!mounted) return;
        if (projectRes.status === "fulfilled") {
          setProjects(
            (projectRes.value?.data?.projects ?? []).map((p) => ({
              id: String(p.id),
              name: p.name,
            })),
          );
        }
        if (deptRes.status === "fulfilled") {
          setDepartments(
            (deptRes.value.data ?? []).map((d) => ({
              id: String(d.id),
              name: d.name,
            })),
          );
        }
        if (userRes.status === "fulfilled") {
          setAssignees(
            (userRes.value.data ?? []).map((u) => ({
              id: String(u.id),
              name: u.name,
            })),
          );
        }
      } catch (err) {
        console.error("Failed to load task filter options:", err);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return { projects, departments, assignees, loading };
}
