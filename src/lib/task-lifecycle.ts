import type { TaskStatusInfo } from "@/types/task";

const COMPLETED_STATUS_NAMES = ["completed", "done", "complete"];

/**
 * Maps a task's existing status/assignment data onto its lifecycle progress:
 *
 * Task Created    -> 0%
 * Assigned        -> 20%
 * Task Started    -> 40%   (status "In Progress")
 * Work Submitted  -> 60%   (no persistent separate state; submission sets
 *                             "Under Review" immediately, see below)
 * Review          -> 80%   (status "Under Review")
 * Completed       -> 100%  (status.isCompleted)
 *
 * "Revision Required" returns the task to an active/in-progress stage (40%). A rejected task is stored as "Assigned",
 * so the server flags it with needsRevision.
 *
 * These are workflow-stage percentages, not measured effort. Lists, subtask rows, the progress card and the review
 * timeline all use this one function.
 */
export interface LifecycleTask {
  status?: TaskStatusInfo | null;
  assignee?: unknown | null;
  needsRevision?: boolean;
}

export const REVISION_LABEL = "Revision Required";
const REVISION_COLOR = "#F59E0B";

/** The status to show: a task waiting for revision says so, whatever its stored status is called. */
export function displayStatus(task: LifecycleTask): TaskStatusInfo | null {
  const status = task.status ?? null;
  if (!status || !task.needsRevision || status.isCompleted === true) return status;
  return { ...status, name: REVISION_LABEL, color: REVISION_COLOR };
}

export function lifecycleProgress(task: LifecycleTask): number {
  const name = (task.status?.name ?? "").trim().toLowerCase();

  if (task.status?.isCompleted === true || COMPLETED_STATUS_NAMES.includes(name)) {
    return 100;
  }
  if (name === "under review") {
    return 80;
  }
  if (task.needsRevision || name === "revision required") {
    return 40;
  }
  if (name === "in progress") {
    return 40;
  }
  return task.assignee ? 20 : 0;
}
