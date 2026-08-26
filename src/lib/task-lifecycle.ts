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
 * "Revision Required" returns the task to an active/in-progress stage (40%).
 */
export function lifecycleProgress(task: {
  status?: TaskStatusInfo | null;
  assignee?: unknown | null;
}): number {
  const name = (task.status?.name ?? "").trim().toLowerCase();

  if (task.status?.isCompleted === true || COMPLETED_STATUS_NAMES.includes(name)) {
    return 100;
  }
  if (name === "under review") {
    return 80;
  }
  if (name === "revision required") {
    return 40;
  }
  if (name === "in progress") {
    return 40;
  }
  return task.assignee ? 20 : 0;
}
