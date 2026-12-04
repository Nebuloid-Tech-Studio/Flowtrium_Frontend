"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import Card from "@/components/ui/Card";
import WorkflowContext from "./WorkflowContext";
import Button from "@/components/ui/Button";
import { useTaskStatuses } from "@/hooks/use-task-statuses";
import { useUpdateTask } from "@/hooks/use-task-review";
import { buildWorkflowProgress } from "@/lib/review-workflow";
import type { ReviewTimelineStep, TaskStatusInfo } from "@/types/task";

/**
 * Where the task stands: the same workflow stage and percentage as the review timeline, from one calculation.
 * The percentage marks the workflow stage, not measured effort. The assignee starts work here.
 */
export default function TaskProgressCard({
  taskId,
  status,
  assignee,
  canStartWork,
  reviewTimeline,
}: {
  taskId: string;
  status: TaskStatusInfo | null | undefined;
  assignee: unknown | null;
  /** From the server: this viewer is the assignee and the work can start now. Never inferred here. */
  canStartWork: boolean;
  reviewTimeline: ReviewTimelineStep[];
}) {
  const statuses = useTaskStatuses();
  const update = useUpdateTask(taskId);
  const [error, setError] = useState<string | null>(null);

  const progress = buildWorkflowProgress({ status, assignee, steps: reviewTimeline });
  const percent = progress.percent;
  const needsRevision = progress.stages.some((stage) => stage.state === "revision");
  const inProgress = statuses.find((s) => s.name.trim().toLowerCase() === "in progress");
  const canStart = canStartWork && !!inProgress;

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
      <p className="mt-2 text-xs text-[#5F6799]">{progress.summary}</p>
      {canStart && <div className="mt-3"><WorkflowContext title={needsRevision ? "Revision required" : "Ready to start"} tone={needsRevision ? "revision" : "neutral"}>
        {needsRevision ? "Resume work when you are ready to prepare the correction." : "Start work when you are ready to begin your assigned task."}
      </WorkflowContext></div>}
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
