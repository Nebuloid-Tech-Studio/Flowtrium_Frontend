import type { ReviewTimelineStep, TaskStatusInfo } from "@/types/task";
import { lifecycleProgress } from "./task-lifecycle";

/**
 * The workflow bar on a task or subtask page.
 *
 * The active stage comes from the task's status, never from a design's status: a rejected or changes-requested design
 * leaves the task's own stage alone. The percentage is the one the progress card shows (lifecycleProgress), and each
 * stage's date is the existing review timeline event, so no history is invented or dropped.
 */

export type WorkflowStageState = "done" | "active" | "upcoming" | "revision";

export interface WorkflowStage {
  key: string;
  label: string;
  state: WorkflowStageState;
  /** When the stage was reached, from the review timeline. Null when no event recorded it. */
  completedAt: string | null;
}

/** One approval stage of the review. A task can have several; they are shown in order. */
export interface ReviewStage {
  key: string;
  label: string;
}

export interface WorkflowProgress {
  stages: WorkflowStage[];
  percent: number;
  /** Index of the stage the task is in. -1 once the task is completed. */
  activeIndex: number;
  /** Short line for the bar, e.g. "Waiting for review". */
  summary: string;
  /** Latest time the review sent the task back, for showing revision history. */
  sentBackAt: string | null;
}

const DEFAULT_REVIEW_STAGES: ReviewStage[] = [{ key: "review", label: "Under Review" }];

function timestampOf(steps: ReviewTimelineStep[], title: string): string | null {
  for (let i = steps.length - 1; i >= 0; i--) {
    if (steps[i].title === title) return steps[i].completedAt;
  }
  return null;
}

export function buildWorkflowProgress(input: {
  status?: TaskStatusInfo | null;
  assignee?: unknown | null;
  steps?: ReviewTimelineStep[];
  reviewStages?: ReviewStage[];
  /** Key of the approval stage the task is waiting at, when the review has more than one. */
  currentReviewStage?: string | null;
}): WorkflowProgress {
  const steps = input.steps ?? [];
  const reviewStages = input.reviewStages?.length ? input.reviewStages : DEFAULT_REVIEW_STAGES;
  const percent = lifecycleProgress({ status: input.status, assignee: input.assignee });
  const completed = percent === 100;
  const name = (input.status?.name ?? "").trim().toLowerCase();
  const revision = !completed && name === "revision required";

  const draft: WorkflowStage[] = [
    {
      key: "created",
      label: "Task Created",
      state: "upcoming",
      completedAt: timestampOf(steps, "Task Created"),
    },
    {
      key: "assigned",
      label: "Task Assigned",
      state: "upcoming",
      completedAt: timestampOf(steps, "Task Assigned"),
    },
    {
      key: "work",
      label: revision ? "Revision Required" : "Work in Progress",
      state: "upcoming",
      completedAt: null,
    },
    ...reviewStages.map((stage, i) => ({
      key: `review:${stage.key}`,
      label: stage.label,
      state: "upcoming" as WorkflowStageState,
      completedAt: i === 0 ? timestampOf(steps, "Review") : null,
    })),
    {
      key: "completed",
      label: "Completed",
      state: "upcoming",
      completedAt: timestampOf(steps, "Completed"),
    },
  ];

  // Index of the first stage that is not yet done. Every stage before it is done.
  let current: number;
  if (completed) {
    current = draft.length;
  } else if (name === "under review") {
    const idx = reviewStages.findIndex((s) => s.key === input.currentReviewStage);
    current = 3 + (idx >= 0 ? idx : 0);
  } else if (revision || name === "in progress") {
    current = 2;
  } else {
    current = 1;
  }

  const stages: WorkflowStage[] = draft.map((stage, i) => ({
    ...stage,
    state:
      i < current
        ? "done"
        : i === current
          ? revision && i === 2
            ? "revision"
            : "active"
          : "upcoming",
  }));

  let summary: string;
  if (completed) {
    summary = "Completed";
  } else if (revision) {
    summary = "Revision required: rework and resubmit for review";
  } else if (name === "under review") {
    const waitingAt = reviewStages[current - 3];
    summary = reviewStages.length > 1 ? `Waiting for ${waitingAt.label}` : "Waiting for review";
  } else if (name === "in progress") {
    summary = "Work in progress";
  } else {
    summary = input.assignee ? "Assigned, not started" : "Not assigned yet";
  }

  const sentBack = [...steps].reverse().find((s) => s.state === "sent_back");

  return {
    stages,
    percent,
    activeIndex: completed ? -1 : current,
    summary,
    sentBackAt: sentBack?.completedAt ?? null,
  };
}
