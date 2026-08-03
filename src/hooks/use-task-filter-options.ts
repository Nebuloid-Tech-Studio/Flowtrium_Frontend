"use client";

import { useEffect, useState } from "react";
import { getDepartmentOptions } from "@/services/department.service";
import { getProjects } from "@/services/project.service";
import { getUsers } from "@/services/user.service";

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
        const [projectRes, deptRes, userRes] = await Promise.all([
          getProjects({ limit: 100 }),
          getDepartmentOptions(),
          getUsers({ limit: 100 }),
        ]);
        if (!mounted) return;
        setProjects(
          (projectRes.data?.projects ?? []).map((p) => ({
            id: String(p.id),
            name: p.name,
          })),
        );
        setDepartments(
          (deptRes.data ?? []).map((d) => ({
            id: String(d.id),
            name: d.name,
          })),
        );
        setAssignees(
          (userRes.data?.users ?? []).map((u) => ({
            id: String(u.id),
            name: u.name,
          })),
        );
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
