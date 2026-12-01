"use client";

import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import TaskFormModal, { type TaskFormData } from "@/components/tasks/TaskFormModal";
import { useCreateTask } from "@/hooks/use-create-task";
import { useTaskStatuses } from "@/hooks/use-task-statuses";
import { toCreateTaskPayload } from "@/lib/task-create-payload";
import { getTaskCreationProjects } from "@/services/project.service";

/**
 * "+ Add Task" inside a project's Tasks section. The same form and creation request as the Tasks page, with this project
 * fixed. Shown only when the server says this project takes new tasks for this viewer (permissions, completed and
 * archived projects); the server checks again on every create.
 */
export default function AddTaskFromProject({ projectId }: { projectId: string }) {
  const queryClient = useQueryClient();
  const { create } = useCreateTask();
  const statuses = useTaskStatuses();
  const [open, setOpen] = useState(false);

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

  async function handleSubmit(data: TaskFormData) {
    await create({ projectId, payload: toCreateTaskPayload(data) });
    // The project's own list and counts, the global Tasks list, the Projects page and the dashboard all change.
    void queryClient.invalidateQueries({ queryKey: ["project-tasks", projectId] });
    void queryClient.invalidateQueries({ queryKey: ["projects"] });
    void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    void queryClient.invalidateQueries({ queryKey: ["tasks"] });
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-[38px] items-center gap-2 rounded-lg bg-[#030526] px-5 text-[13px] font-medium text-white hover:bg-[#0a0f3a] focus-visible:outline-2 focus-visible:outline-[#5665F8]"
      >
        <Plus className="h-4 w-4" />
        Add Task
      </button>
      <TaskFormModal
        open={open}
        mode="create"
        onClose={() => setOpen(false)}
        onSubmit={handleSubmit}
        selectedProjectId={projectId}
        projects={projects}
        statuses={statuses}
        notice={null}
      />
    </>
  );
}
