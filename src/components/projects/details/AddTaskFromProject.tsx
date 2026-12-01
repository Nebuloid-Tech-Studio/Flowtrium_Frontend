"use client";

import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import TaskFormModal, { type TaskFormData } from "@/components/tasks/TaskFormModal";
import { useCreateTask } from "@/hooks/use-create-task";
import { useTaskStatuses } from "@/hooks/use-task-statuses";
import type { TaskFilterOption } from "@/hooks/use-task-filter-options";
import { toCreateTaskPayload } from "@/lib/task-create-payload";
import { getTaskCreationProjects } from "@/services/project.service";

/**
 * "+ Add Task" for one project: in a project's Tasks section, and on each eligible row of the Projects list. The same form
 * and creation request as the Tasks page, with this project fixed. Shown only when the server says this project takes new
 * tasks for this viewer (permissions, completed and archived projects); the server checks again on every create.
 *
 * The form is mounted only while it is open, so a table of many rows does not load statuses or users for each row.
 */
export default function AddTaskFromProject({
  projectId,
  compact = false,
}: {
  projectId: string;
  /** Smaller, for a table row. Same button and behaviour. */
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);

  // One shared request for every row (same key), so a long list does not ask once per row.
  const eligibility = useQuery({
    queryKey: ["task-creation-projects"],
    queryFn: async () => (await getTaskCreationProjects()).data ?? { projects: [], emptyReason: null },
    staleTime: 0,
    refetchOnWindowFocus: "always",
    retry: 1,
  });
  const projects = useMemo(() => eligibility.data?.projects ?? [], [eligibility.data]);
  const allowed = projects.some((p) => String(p.id) === String(projectId));
  if (!allowed) return null;

  return (
    <>
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          setOpen(true);
        }}
        className={
          compact
            ? "inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-md bg-[#030526] px-2.5 text-[11px] font-medium text-white hover:bg-[#0a0f3a] focus-visible:outline-2 focus-visible:outline-[#5665F8]"
            : "inline-flex h-[38px] items-center gap-2 rounded-lg bg-[#030526] px-5 text-[13px] font-medium text-white hover:bg-[#0a0f3a] focus-visible:outline-2 focus-visible:outline-[#5665F8]"
        }
      >
        <Plus className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} />
        Add Task
      </button>
      {open && (
        // A table row opens its project on click and on Enter. Clicks and keys inside this form must not reach the row.
        <div className="contents" onClick={(event) => event.stopPropagation()} onKeyDown={(event) => event.stopPropagation()}>
          <AddTaskDialog projectId={projectId} projects={projects} onClose={() => setOpen(false)} />
        </div>
      )}
    </>
  );
}

function AddTaskDialog({
  projectId,
  projects,
  onClose,
}: {
  projectId: string;
  projects: TaskFilterOption[];
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const { create } = useCreateTask();
  const statuses = useTaskStatuses();

  async function handleSubmit(data: TaskFormData) {
    await create({ projectId, payload: toCreateTaskPayload(data) });
    // The project's own list and counts, the global Tasks list, the Projects page and the dashboard all change.
    void queryClient.invalidateQueries({ queryKey: ["project-tasks", projectId] });
    void queryClient.invalidateQueries({ queryKey: ["projects"] });
    void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    void queryClient.invalidateQueries({ queryKey: ["tasks"] });
    onClose();
  }

  return (
    <TaskFormModal
      open
      mode="create"
      onClose={onClose}
      onSubmit={handleSubmit}
      selectedProjectId={projectId}
      projects={projects}
      statuses={statuses}
      notice={null}
    />
  );
}
