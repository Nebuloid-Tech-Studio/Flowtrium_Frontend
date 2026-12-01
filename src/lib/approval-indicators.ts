/**
 * The rules behind every approval indicator: the sidebar count, the red marks on projects, tasks and subtasks, where a
 * Review action leads, and the wording of deadlines. The server decides what is outstanding; these functions only turn
 * its answer into what is shown. Pure, so they are tested without a browser.
 */

export type ReviewTiming = "OVERDUE" | "DUE_TODAY" | "LATER" | "NONE";

/** The sidebar number. Nothing is shown at zero, so the badge is hidden rather than reading "0". */
export function sidebarApprovalCount(total: number | null | undefined): number | undefined {
  return typeof total === "number" && total > 0 ? total : undefined;
}

/** Actionable obligations in one project, from the shared answer. Zero for anything unknown. */
export function projectReviewCount(byProject: Record<string, number> | null | undefined, projectId: string): number {
  const count = byProject?.[projectId];
  return typeof count === "number" && count > 0 ? count : 0;
}

/** Whether the Projects navigation should carry a red dot: some project has work waiting for this viewer. */
export function anyProjectWaiting(byProject: Record<string, number> | null | undefined): boolean {
  return Object.values(byProject ?? {}).some((count) => count > 0);
}

/** A project's approval queue: its Approvals tab, opened directly. */
export function projectApprovalsHref(projectId: string): string {
  return `/projects/${projectId}?tab=approvals`;
}

/** The project tab named by a location's query string, if it names one of the project's tabs. */
export function tabFromSearch(search: string, tabs: readonly string[]): string | null {
  const tab = new URLSearchParams(search).get("tab");
  return tab && tabs.includes(tab) ? tab : null;
}

/** Where the Review action of a task or subtask leads: a subtask's page sits under its parent. */
export function reviewHref(row: { taskId?: string; id?: string; taskType?: string; parentTaskId?: string | null }): string {
  const id = row.taskId ?? row.id ?? "";
  if (row.parentTaskId) return `/tasks/${row.parentTaskId}/subtasks/${id}`;
  return `/tasks/${id}`;
}

/**
 * Where a dashboard approval item opens: a design approval on its own page, or a task or subtask review through reviewHref
 * (a subtask under its parent). Built from ids only; these are the routes that already exist.
 */
export function approvalHref(item: {
  kind?: "TASK" | "DESIGN";
  taskId: string;
  parentTaskId?: string | null;
  deliverableId?: string | null;
}): string {
  if (item.kind === "DESIGN" && item.deliverableId) return `/approvals/${item.taskId}/${item.deliverableId}`;
  return reviewHref({ taskId: item.taskId, parentTaskId: item.parentTaskId ?? null });
}

/** "Overdue" or "Due today" in words, or null for a later or undated deadline. */
export function timingWord(timing: ReviewTiming | null | undefined): string | null {
  if (timing === "OVERDUE") return "Overdue";
  if (timing === "DUE_TODAY") return "Due today";
  return null;
}

/**
 * What the sidebar's Approvals count shows. A failed request is never a number: it is an error, not a zero. Loading shows
 * nothing yet; a successful zero shows nothing (as it always has); a successful count shows the count. Pure, so each
 * state is tested without a browser. The server still decides the count; this only says what state the answer is in.
 */
export type ApprovalBadge =
  | { kind: "loading" }
  | { kind: "zero" }
  | { kind: "count"; count: number }
  | { kind: "error" };

export function approvalBadge(state: {
  isPending: boolean;
  isError: boolean;
  total: number | null | undefined;
}): ApprovalBadge {
  if (state.isError) return { kind: "error" };
  if (state.isPending || typeof state.total !== "number") return { kind: "loading" };
  if (state.total > 0) return { kind: "count", count: state.total };
  return { kind: "zero" };
}

/** The approval mark of one list row: what this viewer must decide on it, and where that opens. */
export type RowApprovalMark = {
  kind: "TASK" | "DESIGN";
  label: string;
  href: string;
} | null;

/**
 * The approval mark of a row. The server decides what is actionable (canDecideReview, designApproval); this only words it.
 * A task review wins; a design waiting on this viewer shows its own mark and opens its design, never the task review. A
 * row with neither shows no mark, and its real status is shown in every case.
 */
export function rowApprovalMark(row: {
  id?: string;
  taskId?: string;
  parentTaskId?: string | null;
  canDecideReview?: boolean;
  reviewTiming?: ReviewTiming | null;
  designApproval?: { count: number; deliverableId: string } | null;
}): RowApprovalMark {
  const id = row.id ?? row.taskId ?? "";
  if (row.canDecideReview) {
    return {
      kind: "TASK",
      label: `Approval required${timingLabel(row.reviewTiming)}`,
      href: reviewHref({ taskId: id, parentTaskId: row.parentTaskId ?? null }),
    };
  }
  if (row.designApproval && row.designApproval.count > 0) {
    return {
      kind: "DESIGN",
      label: row.designApproval.count === 1 ? "Design approval required" : `${row.designApproval.count} design approvals required`,
      href: approvalHref({ kind: "DESIGN", taskId: id, deliverableId: row.designApproval.deliverableId }),
    };
  }
  return null;
}

/** The deadline's part of the approval label. The deadline is the task's, never an approval deadline. */
export function timingLabel(timing: ReviewTiming | null | undefined): string {
  if (timing === "OVERDUE") return " · Overdue";
  if (timing === "DUE_TODAY") return " · Due today";
  return "";
}

/** A parent's count of subtasks waiting for this viewer. Null at zero, so no label is drawn. */
export function parentWaitingLabel(count: number | null | undefined): string | null {
  if (!count || count <= 0) return null;
  return count === 1 ? "1 subtask awaiting review" : `${count} subtasks awaiting review`;
}

/** The words for a project's count, for its link. */
export function projectWaitingLabel(count: number): string {
  return count === 1 ? "1 to review" : `${count} to review`;
}
