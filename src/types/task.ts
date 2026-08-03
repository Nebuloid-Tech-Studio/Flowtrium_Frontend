export interface TaskUser {
  id: number;
  name: string;
  email: string;
  avatar: string | null;
}

export interface TaskDepartment {
  id: number;
  name: string;
}

export interface TaskStatusInfo {
  id: string;
  name: string;
  color: string;
}

export interface TaskProject {
  id: string;
  name: string;
}

export type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export interface TaskPermissions {
  canEdit: boolean;
  canDelete: boolean;
  canAssign: boolean;
  canComment: boolean;
  canUpload: boolean;
  canManageMembers: boolean;
  canChangeStatus: boolean;
  canUpdateProgress: boolean;
}

export interface TaskListItem {
  id: string;
  title: string;
  description: string | null;
  priority: TaskPriority;
  progress: number;
  deadline: string | null;
  estimatedHours: number | null;
  actualHours: number | null;
  statusId: string;
  projectId: string;
  project: TaskProject | null;
  assignee: TaskUser | null;
  department: TaskDepartment | null;
  status: TaskStatusInfo;
  subtaskCount: number;
  completedSubtasks: number;
  attachmentsCount: number;
  commentsCount: number;
  permissions: TaskPermissions;
  createdAt: string;
  updatedAt: string;
}

export interface TaskSummary {
  totalTasks: number;
  inProgressTasks: number;
  overdueTasks: number;
  completedTasks: number;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface TasksListResponse {
  tasks: TaskListItem[];
  pagination: PaginationInfo;
}

export interface CreateTaskPayload {
  title: string;
  description?: string;
  priority?: string;
  deadline?: string | null;
  assigneeId?: number | null;
}
