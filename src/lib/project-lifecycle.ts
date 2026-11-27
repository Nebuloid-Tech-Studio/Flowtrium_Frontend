/**
 * Completing and reopening a project: which action a status offers, and how the server's refusal is shown.
 * The server decides whether either is allowed; this only chooses the button and words the answer.
 *
 * Statuses arrive in two shapes: the API's "COMPLETED" and the project table's "completed". Both are handled here, so
 * no screen compares them itself.
 */
export type LifecycleAction = "complete" | "reopen";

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
