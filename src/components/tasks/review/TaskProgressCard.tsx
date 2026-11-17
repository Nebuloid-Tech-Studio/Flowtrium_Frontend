"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { useTaskStatuses } from "@/hooks/use-task-statuses";
import { useUpdateTask } from "@/hooks/use-task-review";
import { lifecycleProgress } from "@/lib/task-lifecycle";
import type { TaskStatusInfo } from "@/types/task";

/** Words for each stage of the task lifecycle, matching lib/task-lifecycle.ts. */
function stageLabel(statusName: string, isCompleted: boolean, hasAssignee: boolean): string {
  const name = statusName.trim().toLowerCase();
  if (isCompleted) return "Completed";
  if (name === "under review") return "Waiting for review";
  if (name === "revision required") return "Changes requested";
  if (name === "in progress") return "In progress";
  return hasAssignee ? "Assigned, not started" : "Not assigned yet";
}

// From these statuses the person doing the task can start (or resume) work.
const STARTABLE = new Set(["pending", "assigned", "revision required"]);

/**
 * Where the task stands, as the same percentage the task list and project page show.
 * Progress follows the workflow: the assignee starts work here, then submits it for review.
 */
export default function TaskProgressCard({
  taskId,
  status,
  assignee,
  canChangeStatus,
}: {
  taskId: string;
  status: TaskStatusInfo | null | undefined;
  assignee: unknown | null;
  canChangeStatus: boolean;
}) {
  const statuses = useTaskStatuses();
  const update = useUpdateTask(taskId);
  const [error, setError] = useState<string | null>(null);

  const statusName = status?.name ?? "";
  const isCompleted = status?.isCompleted === true;
  const percent = lifecycleProgress({ status, assignee });
  const inProgress = statuses.find((s) => s.name.trim().toLowerCase() === "in progress");
  const canStart =
    canChangeStatus &&
    !!assignee &&
    !isCompleted &&
    !!inProgress &&
    STARTABLE.has(statusName.trim().toLowerCase());

  return (
    <Card className="p-5">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[#080D69]">Progress</h3>
        <span className="text-sm font-semibold text-[#080D69]">{percent}%</span>
      </div>
      <div
        className="h-2 rounded-full bg-[#E5E7EB]"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Task progress"
      >
        <div
          className="h-2 rounded-full bg-[#5665F8] transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="mt-2 text-xs text-[#5F6799]">
        {stageLabel(statusName, isCompleted, !!assignee)}
      </p>
      {canStart && (
        <Button
          size="sm"
          className="mt-3 w-full"
          disabled={update.isPending}
          onClick={() => {
            setError(null);
            update.mutate(
              { statusId: inProgress!.id },
              {
                onError: (err) =>
                  setError((err as { message?: string })?.message || "Could not start the task."),
              },
            );
          }}
        >
          <Play className="mr-1.5 h-3.5 w-3.5" />
          {update.isPending
            ? "Starting..."
            : statusName.trim().toLowerCase() === "revision required"
              ? "Resume work"
              : "Start work"}
        </Button>
      )}
      {error && <p className="mt-2 text-xs text-[#DC2626]">{error}</p>}
    </Card>
  );
}
