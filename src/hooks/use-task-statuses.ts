"use client";

import { useEffect, useState } from "react";
import type { TaskFilterOption } from "@/hooks/use-task-filter-options";
import { authFetch } from "@/lib/utils";

/** Every task status of the organization, in order (not only the ones tasks happen to use). */
export function useTaskStatuses(): TaskFilterOption[] {
  const [statuses, setStatuses] = useState<TaskFilterOption[]>([]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await authFetch("/task-statuses");
        const json = await res.json();
        if (!mounted || !res.ok) return;
        setStatuses(
          (json.data as { id: string; name: string }[]).map((s) => ({
            id: s.id,
            name: s.name,
          })),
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
