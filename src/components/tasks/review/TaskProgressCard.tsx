"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { useTaskStatuses } from "@/hooks/use-task-statuses";
import { useUpdateTask } from "@/hooks/use-task-review";
import { buildWorkflowProgress } from "@/lib/review-workflow";
import type { ReviewTimelineStep, TaskStatusInfo } from "@/types/task";

// From these statuses the person doing the task can start (or resume) work.
const STARTABLE = new Set(["pending", "assigned", "revision required"]);

/**
 * Where the task stands: the same workflow stage and percentage as the review timeline, from one calculation.
 * The percentage marks the workflow stage, not measured effort. The assignee starts work here.
 */
export default function TaskProgressCard({
  taskId,
  status,
  assignee,
  canChangeStatus,
  reviewTimeline,
}: {
  taskId: string;
  status: TaskStatusInfo | null | undefined;
  assignee: unknown | null;
  canChangeStatus: boolean;
  reviewTimeline: ReviewTimelineStep[];
}) {
  const statuses = useTaskStatuses();
  const update = useUpdateTask(taskId);
  const [error, setError] = useState<string | null>(null);

  const statusName = status?.name ?? "";
  const isCompleted = status?.isCompleted === true;
  const progress = buildWorkflowProgress({ status, assignee, steps: reviewTimeline });
  const percent = progress.percent;
  const needsRevision = progress.stages.some((stage) => stage.state === "revision");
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
        {progress.summary}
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
            : needsRevision
              ? "Resume work"
              : "Start work"}
        </Button>
      )}
      {error && <p className="mt-2 text-xs text-[#DC2626]">{error}</p>}
    </Card>
  );
}
