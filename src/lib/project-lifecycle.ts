/**
 * Completing and reopening a project: which action a status offers, and how the server's refusal is shown.
 * The server decides whether either is allowed; this only chooses the button and words the answer.
 *
 * Statuses arrive in two shapes: the API's "COMPLETED" and the project table's "completed". Both are handled here, so
 * no screen compares them itself.
 */
export type LifecycleAction = "complete" | "reopen";

/** The Projects page tabs. The server decides which one a project belongs to (a custom status can complete it). */
export type ProjectLifecycle = "ongoing" | "completed" | "archived";

export const PROJECT_TABS: Array<{ key: ProjectLifecycle; label: string }> = [
  { key: "ongoing", label: "Ongoing" },
  { key: "completed", label: "Completed" },
  { key: "archived", label: "Archived" },
];

/** The filters offered inside the Ongoing tab, with the status each one asks the server for. */
export const ONGOING_FILTERS: Array<{ label: string; status?: string }> = [
  { label: "All" },
  { label: "Active", status: "ACTIVE" },
  { label: "On Hold", status: "ON_HOLD" },
  { label: "Delayed", status: "DELAYED" },
];

/** What the list asks the server for. A filter applies only within Ongoing. */
export function listQueryFor(tab: ProjectLifecycle, filter: string): { lifecycle: ProjectLifecycle; status?: string } {
  const status = tab === "ongoing" ? ONGOING_FILTERS.find((f) => f.label === filter)?.status : undefined;
  return status ? { lifecycle: tab, status } : { lifecycle: tab };
}

/**
 * The status to show and to offer actions for, in the API's spelling. The server's lifecycle wins, so a project
 * completed through a custom status reads as Completed and offers Reopen.
 */
export function shownProjectStatus<T extends string>(
  status: T,
  lifecycle: ProjectLifecycle | undefined,
): T | "COMPLETED" | "ARCHIVED" {
  if (lifecycle === "completed") return "COMPLETED";
  if (lifecycle === "archived") return "ARCHIVED";
  return status;
}

/** The page to show once the list has shrunk, for example after the last project on a page was completed. */
export function pageWithin(page: number, totalPages: number): number {
  return Math.min(page, Math.max(1, totalPages));
}

export type NoEligibleProjectReason = "NOT_ALLOWED" | "NO_PROJECTS" | "NONE_ASSIGNED" | "ALL_CLOSED";

/** Why the new task form has no project to offer, and what to do about it. */
export function noEligibleProjectMessage(reason: NoEligibleProjectReason | null | undefined): string {
  switch (reason) {
    case "NOT_ALLOWED":
      return "You don't have permission to create tasks. Ask your organization's Owner if you need it.";
    case "NO_PROJECTS":
      return "There are no projects yet. Create a project first, then add tasks to it.";
    case "NONE_ASSIGNED":
      return "You can't create tasks in any project yet. Ask the Owner or a project manager to give you a project.";
    case "ALL_CLOSED":
      return "Every project you can add tasks to is completed or archived. Reopen or restore one from the Projects page, or create a new project.";
    default:
      return "There is no project you can add a task to.";
  }
}

const normalize = (status: string | null | undefined) => (status ?? "").trim().toLowerCase().replace(/_/g, "-");

export function canMarkComplete(status: string | null | undefined): boolean {
  const value = normalize(status);
  return value !== "" && value !== "completed" && value !== "archived";
}

export function canReopen(status: string | null | undefined): boolean {
  return normalize(status) === "completed";
}

/** The status each action asks the server for. */
export function targetStatus(action: LifecycleAction): "COMPLETED" | "ACTIVE" {
  return action === "complete" ? "COMPLETED" : "ACTIVE";
}

export interface LifecycleError {
  message: string;
  /** One line per thing still open, when completion was refused. */
  items: string[];
}

interface ServerError {
  message?: string;
  errors?: string[];
  blockers?: {
    tasks?: Array<{ title: string; taskType: string; status: string }>;
    approvals?: Array<{ name: string; taskTitle: string }>;
  };
}

export function lifecycleErrorOf(error: unknown, action: LifecycleAction): LifecycleError {
  const body = (error ?? {}) as ServerError;
  const items = [
    ...(body.blockers?.tasks ?? []).map(
      (task) => `${task.taskType === "SUBTASK" ? "Subtask" : "Task"} "${task.title}": ${task.status}`,
    ),
    ...(body.blockers?.approvals ?? []).map(
      (approval) => `Design "${approval.name}" on "${approval.taskTitle}": waiting for approval`,
    ),
  ];
  const fallback =
    action === "complete" ? "The project could not be completed." : "The project could not be reopened.";
  return { message: body.message || body.errors?.[0] || fallback, items };
}
