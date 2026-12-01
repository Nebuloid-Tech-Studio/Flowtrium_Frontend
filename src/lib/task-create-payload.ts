import type { TaskFormData } from "@/components/tasks/TaskFormModal";
import type { CreateTaskPayload } from "@/types/task";

/**
 * The create-task payload from the shared task form. Used by every place that creates a task, so the global Tasks page
 * and a project's own Tasks section send the same request.
 */
export function toCreateTaskPayload(data: TaskFormData): CreateTaskPayload {
  return {
    title: data.title,
    description: data.description || undefined,
    priority: data.priority,
    deadline: data.deadline || null,
    assigneeId: data.assigneeId ? Number(data.assigneeId) : null,
    estimatedHours: data.estimatedHours ? Number(data.estimatedHours) : null,
  };
}
