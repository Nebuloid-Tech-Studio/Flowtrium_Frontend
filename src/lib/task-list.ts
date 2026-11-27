/**
 * The Tasks page tabs and filters. The server counts across every task the viewer may see; this chooses which of those
 * counts to show and what to ask for.
 */
export type TaskTab = "ongoing" | "completed";

export const TASK_TABS: Array<{ key: TaskTab; label: string }> = [
  { key: "ongoing", label: "Ongoing" },
  { key: "completed", label: "Completed" },
];

/** The filter for work a review sent back. It is stored as Assigned, so it is not a status id. */
export const REVISION_KEY = "REVISION_REQUIRED";

export interface StatusFilterCount {
  id: string;
  name: string;
  color: string;
  completed: boolean;
  count: number;
}

export interface TaskListCounts {
  total: number;
  ongoing: number;
  completed: number;
  overdue: number;
  statuses: StatusFilterCount[];
}

export function taskListQuery(
  tab: TaskTab,
  filter: string,
): { completion: TaskTab; statusId?: string; workflow?: "revision" } {
  if (filter === "All") return { completion: tab };
  if (filter === REVISION_KEY) return { completion: tab, workflow: "revision" };
  return { completion: tab, statusId: filter };
}

/** The status filters that belong in a tab. */
export function statusFiltersFor(counts: TaskListCounts | null, tab: TaskTab): StatusFilterCount[] {
  return (counts?.statuses ?? []).filter((status) => status.completed === (tab === "completed"));
}

/**
 * Whether a deadline is shown as overdue: only for unfinished work, from the day after it. `deadline` and `today` are
 * YYYY-MM-DD.
 */
export function isShownOverdue(deadline: string | null | undefined, completed: boolean, today: string): boolean {
  return !completed && !!deadline && deadline.slice(0, 10) < today;
}
