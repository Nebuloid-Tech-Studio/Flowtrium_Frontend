"use client";

import { useQuery } from "@tanstack/react-query";
import { getProjectSummary } from "@/services/project.service";

/**
 * The Projects page cards, counted by the server across every project the viewer may open. Always treated as out of
 * date, so returning to the page or tab counts again. The key sits under "projects", so completing or reopening a
 * project, and deciding a task there, refresh it too.
 */
export function useProjectSummary() {
  const query = useQuery({
    queryKey: ["projects", "summary"],
    queryFn: async () => (await getProjectSummary()).data ?? null,
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: "always",
    retry: 1,
  });
  return { summary: query.data ?? null, refetchSummary: query.refetch };
}
