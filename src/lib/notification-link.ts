/**
 * Where a notification opens. A subtask notification carries the subtask's id and, when known, its parent's id, so the
 * link opens the subtask directly (its page is nested under the parent). Anything else opens the task itself.
 * Pure, so it can be tested without the app.
 */
export interface NotificationTarget {
  taskId: string | null;
  parentTaskId?: string | null;
}

export function notificationTaskPath(item: NotificationTarget): string | null {
  if (!item.taskId) return null;
  if (item.parentTaskId) return `/tasks/${item.parentTaskId}/subtasks/${item.taskId}`;
  return `/tasks/${item.taskId}`;
}
