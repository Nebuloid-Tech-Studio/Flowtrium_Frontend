"use client";

import { useQuery } from "@tanstack/react-query";
import { authFetch } from "@/lib/utils";

export interface CalendarItem {
  id: string;
  kind: "TASK" | "PROJECT" | "MILESTONE" | "HOLIDAY";
  title: string;
  date: string;
  projectId: string;
  projectName: string;
  taskId: string | null;
  done: boolean;
  overdue: boolean;
}

/** Colleagues who can be invited to a meeting (everyone active except you). */
export function useCalendarPeople(enabled: boolean) {
  return useQuery({
    queryKey: ["calendar-people"],
    queryFn: async () => {
      const res = await authFetch("/calendar/people");
      const json = await res.json();
      if (!res.ok) throw json;
      return (json.data ?? []) as { id: number; name: string }[];
    },
    enabled,
    staleTime: 5 * 60_000,
  });
}

/** Flowtrium's own dates between two YYYY-MM-DD days: task deadlines, project deadlines, milestones. */
export function useCalendarItems(from: string, to: string) {
  return useQuery({
    queryKey: ["calendar-items", from, to],
    queryFn: async () => {
      const res = await authFetch(`/calendar/items?from=${from}&to=${to}`);
      const json = await res.json();
      if (!res.ok) throw json;
      return (json.data?.items ?? []) as CalendarItem[];
    },
    staleTime: 60_000,
  });
}
