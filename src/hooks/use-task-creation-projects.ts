"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { noEligibleProjectMessage } from "@/lib/project-lifecycle";
import { getTaskCreationProjects } from "@/services/project.service";
import type { TaskFilterOption } from "@/hooks/use-task-filter-options";

type State =
  | { phase: "loading" }
  | { phase: "failed"; message: string }
  | { phase: "ready"; projects: TaskFilterOption[]; emptyMessage: string | null };

/**
 * The projects the new task form may offer. Asked for each time the form opens, so a project completed or archived
 * since is not offered. `notice` is set while there is no form to show: loading, failed, or nothing eligible.
 */
export function useTaskCreationProjects(open: boolean) {
  const [state, setState] = useState<State>({ phase: "loading" });
  const latestRequest = useRef(0);

  const load = useCallback(async () => {
    const request = ++latestRequest.current;
    try {
      const res = await getTaskCreationProjects();
      if (request !== latestRequest.current) return;
      const projects = (res.data?.projects ?? []).map((p) => ({ id: String(p.id), name: p.name }));
      setState({
        phase: "ready",
        projects,
        emptyMessage: projects.length === 0 ? noEligibleProjectMessage(res.data?.emptyReason) : null,
      });
    } catch (err) {
      if (request !== latestRequest.current) return;
      setState({
        phase: "failed",
        message:
          (err as { message?: string })?.message || "Couldn't load your projects. Close this and try again.",
      });
    }
  }, []);

  useEffect(() => {
    if (!open) {
      latestRequest.current += 1;
      setState({ phase: "loading" });
      return;
    }
    void load();
  }, [open, load]);

  const notice =
    state.phase === "loading"
      ? "Loading your projects..."
      : state.phase === "failed"
        ? state.message
        : state.emptyMessage;

  return {
    projects: state.phase === "ready" ? state.projects : [],
    notice,
    /** Reloads without hiding the open form, for when the server refuses a project that has since closed. */
    refresh: load,
  };
}
