/**
 * Shared date helpers for project deadline/status logic.
 * All deadline literals are DATEONLY strings (YYYY-MM-DD).
 */

/**
 * Returns true if the given date string is in the past (before end of today).
 * Returns false for null/undefined/invalid dates.
 */
export function isDateOverdue(dateStr: string | null | undefined): boolean {
  if (!dateStr) return false;
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(parsed);
  target.setHours(0, 0, 0, 0);
  return target.getTime() < today.getTime();
}

/**
 * Returns the effective deadline date string for a project, preferring
 * the explicit `deadline` field and falling back to `endDate`.
 */
export function getEffectiveDeadline(
  deadline: string | null | undefined,
  endDate: string | null | undefined,
): string | null {
  return deadline || endDate || null;
}
