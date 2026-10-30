"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authFetch } from "@/lib/utils";

export type StartPage =
  | "dashboard"
  | "projects"
  | "tasks"
  | "calendar"
  | "messages";
export type CalendarView = "month" | "week" | "day";

export interface Preferences {
  mutedNotificationTypes: string[];
  startPage: StartPage;
  calendarView: CalendarView;
  notificationTypes?: string[];
}

const KEY = ["preferences"];

export async function fetchPreferences(): Promise<Preferences> {
  const res = await authFetch("/preferences");
  const json = await res.json();
  if (!res.ok) throw json;
  return json.data as Preferences;
}

export function usePreferences() {
  return useQuery({
    queryKey: KEY,
    queryFn: fetchPreferences,
    staleTime: 5 * 60_000,
  });
}

export function useSavePreferences() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (
      changes: Partial<Omit<Preferences, "notificationTypes">>,
    ) => {
      const res = await authFetch("/preferences", {
        method: "PUT",
        body: JSON.stringify(changes),
      });
      const json = await res.json();
      if (!res.ok) throw json;
      return json.data as Preferences;
    },
    onSuccess: (data) => {
      queryClient.setQueryData<Preferences>(KEY, (old) => ({
        ...old,
        ...data,
      }));
    },
  });
}

/** The page chosen in Preferences, or the fallback when none is set or it can't be read. */
export async function startPagePath(fallback: string): Promise<string> {
  if (fallback !== "/dashboard") return fallback;
  try {
    const prefs = await fetchPreferences();
    return START_PAGE_PATHS[prefs.startPage] ?? fallback;
  } catch {
    return fallback;
  }
}

/** Where to go after signing in, as a path. */
export const START_PAGE_PATHS: Record<StartPage, string> = {
  dashboard: "/dashboard",
  projects: "/projects",
  tasks: "/tasks",
  calendar: "/calendar",
  messages: "/messages",
};
