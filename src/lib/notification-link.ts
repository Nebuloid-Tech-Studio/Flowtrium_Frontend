/**
 * Where a notification opens. A subtask notification carries the subtask's id and, when known, its parent's id, so the
 * link opens the subtask directly (its page is nested under the parent). Anything else opens the task itself.
 * Pure, so it can be tested without the app.
 */
export interface NotificationTarget {
  taskId: string | null;
  parentTaskId?: string | null;
}

export interface NotificationDestination extends NotificationTarget {
  projectId?: string | null;
  /** Sent by the server only to someone permitted to review that design. */
  deliverableId?: string | null;
  /** False when what it was about has been deleted or can no longer be opened. */
  available?: boolean;
}

/**
 * The page a notification opens: the design's review page when the server names the design, which it does only for those
 * permitted to review it (a role alone does not say so); else the subtask or task; else the project. Nothing when it can
 * no longer be opened.
 */
export function notificationPath(item: NotificationDestination): string | null {
  if (item.available === false) return null;
  if (item.taskId && item.deliverableId) {
    return `/approvals/${item.taskId}/${item.deliverableId}`;
  }
  const task = notificationTaskPath(item);
  if (task) return task;
  return item.projectId ? `/projects/${item.projectId}` : null;
}

export function notificationTaskPath(item: NotificationTarget): string | null {
  if (!item.taskId) return null;
  if (item.parentTaskId) return `/tasks/${item.parentTaskId}/subtasks/${item.taskId}`;
  return `/tasks/${item.taskId}`;
}
