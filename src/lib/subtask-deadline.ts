/**
 * The subtask deadline rule as the form shows it: a subtask is never due after its parent task. The server enforces the
 * same rule on every write. Plain calendar dates (YYYY-MM-DD) are compared as text, so no timezone can move a day.
 */
export const SUBTASK_AFTER_PARENT_MESSAGE = "Subtask deadline cannot be later than the parent task deadline.";

const day = (value: string | null | undefined) => (value ? value.slice(0, 10) : "");

/** The message when this subtask deadline is later than the parent's, or null when it is allowed (or not checkable). */
export function subtaskDeadlineError(
  deadline: string | null | undefined,
  parentDeadline: string | null | undefined,
): string | null {
  const sub = day(deadline);
  const parent = day(parentDeadline);
  if (!sub || !parent) return null;
  return sub > parent ? SUBTASK_AFTER_PARENT_MESSAGE : null;
}

/** "10 Dec 2026" for a calendar date, built from its parts so no timezone shifts it. */
export function formatCalendarDay(value: string): string {
  const [y, m, d] = day(value).split("-").map(Number);
  if (!y || !m || !d) return value;
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
