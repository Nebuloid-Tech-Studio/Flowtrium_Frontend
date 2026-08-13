"use client";

import { useEffect, useState } from "react";
import type { TaskFilterOption } from "@/hooks/use-task-filter-options";
import { getTasks } from "@/services/task.service";
import type { TaskStatusInfo } from "@/types/task";

export function useTaskStatuses(): TaskFilterOption[] {
  const [statuses, setStatuses] = useState<TaskFilterOption[]>([]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await getTasks({ limit: 100 });
        if (!mounted || !res.data) return;
        const map = new Map<string, TaskStatusInfo>();
        for (const task of res.data.tasks) {
          map.set(task.status.id, task.status);
        }
        setStatuses(
          Array.from(map.values()).map((s) => ({ id: s.id, name: s.name })),
        );
      } catch (err) {
        console.error("Failed to load task statuses:", err);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return statuses;
}
