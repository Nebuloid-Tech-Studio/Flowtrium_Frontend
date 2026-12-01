import type { TaskListCounts } from "@/lib/task-list";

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
  isCompleted?: boolean;
}

export interface TaskProject {
  id: string;
  name: string;
}

export type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export type TaskType = "TASK" | "SUBTASK";

export interface TaskPermissions {
  canEdit: boolean;
  canDelete: boolean;
  canAssign: boolean;
  canComment: boolean;
  canUpload: boolean;
  canManageMembers: boolean;
  canChangeStatus: boolean;
  /** May begin the work: only the assignee, on work waiting to start. The server enforces it; this only shows the button. */
  canStartWork?: boolean;
  canUpdateProgress: boolean;
  /** May split the task into subtasks (whoever manages it, or the person it is assigned to). */
  canAddSubtasks?: boolean;
}

/** A design approval this viewer must decide on this task: the row opens that design. */
export interface TaskDesignApproval {
  count: number;
  deliverableId: string;
}

export interface TaskListItem {
  /** In the hierarchical list, a root's subtasks that match the filters. */
  children?: TaskListItem[];
  /** The parent is listed only because a subtask of it matches. */
  isContext?: boolean;
  /** A completed subtask shown under its ongoing parent, counted in Completed. */
  outsideTab?: boolean;
  /** A completed task that was finished after its deadline. */
  completedLate?: boolean;
  /** The review returned it and the revision is not resubmitted yet. */
  needsRevision?: boolean;
  /** In a project's task list: it is under review and the viewer may approve it or send it back. */
  canDecideReview?: boolean;
  /** Subtasks under this task that the viewer must review now. */
  subtasksAwaitingReview?: number;
  /** The task's deadline against today, for a review the viewer must decide. */
  reviewTiming?: "OVERDUE" | "DUE_TODAY" | "LATER" | "NONE" | null;
  /** A design approval this viewer must decide on this task (not a task review). */
  designApproval?: TaskDesignApproval | null;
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
  taskType: TaskType;
  parentTaskId: string | null;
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
  /** Counted across every task the filters match, not just this page. */
  counts?: TaskListCounts;
  pagination: PaginationInfo;
}

export interface CreateTaskPayload {
  title: string;
  description?: string;
  priority?: string;
  deadline?: string | null;
  assigneeId?: number | null;
  estimatedHours?: number | null;
}

export interface UpdateTaskPayload {
  title?: string;
  description?: string | null;
  priority?: string;
  deadline?: string | null;
  assigneeId?: number | null;
  statusId?: string;
  estimatedHours?: number | null;
}

export interface TaskDetail {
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
  taskType: TaskType;
  parentTaskId: string | null;
  departmentId: number | null;
  assigneeId: number | null;
  assignee: TaskUser | null;
  department: TaskDepartment | null;
  taskStatus: TaskStatusInfo;
  creator: TaskUser | null;
  updater: TaskUser | null;
  createdBy: number;
  updatedBy: number | null;
  subtasks: {
    id: string;
    title: string;
    completed: boolean;
    sortOrder: number;
  }[];
  taskMembers: {
    id: string;
    userId: number;
    joinedAt: string;
    user?: TaskUser;
  }[];
  summary: {
    subtaskCount: number;
    completedSubtasks: number;
    commentsCount: number;
    attachmentsCount: number;
    activityCount: number;
    memberCount: number;
  };
  permissions: TaskPermissions;
  createdAt: string;
  updatedAt: string;
}

export type AttachmentType = "FILE" | "DESIGN" | "LINK";

export interface TaskSubtask {
  needsRevision?: boolean;
  id: string;
  taskId: string;
  title: string;
  completed: boolean;
  sortOrder: number;
  assignee?: TaskUser | null;
  status?: TaskStatusInfo | null;
  progress?: number;
  deadline?: string | null;
}

export interface CreateSubtaskPayload {
  title: string;
  description?: string;
  priority?: TaskPriority;
  deadline?: string | null;
  assigneeId?: number | null;
  statusId?: string;
  estimatedHours?: number | null;
  sortOrder?: number;
}

export interface SubtaskUpdatePayload {
  title?: string;
  description?: string | null;
  priority?: TaskPriority;
  deadline?: string | null;
  assigneeId?: number | null;
  statusId?: string;
  progress?: number;
  estimatedHours?: number | null;
  actualHours?: number | null;
  completed?: boolean;
  sortOrder?: number;
}

export interface SubtaskListResponse {
  subtasks: TaskSubtask[];
}

export interface ReviewTimelineStep {
  title: string;
  state: "done" | "current" | "sent_back";
  completedAt: string | null;
  user: TaskUser | null;
}

export interface ApprovalInfo {
  approvalRequired: boolean;
  canApprove: boolean;
  canReject: boolean;
  currentStage: "manager" | "owner" | null;
  waitingFor: string | null;
}

export interface TaskReviewPermissions extends TaskPermissions {
  canSubmitReview: boolean;
  canApprove: boolean;
  canReject: boolean;
  /** Subtasks only: may copy an approved design into the parent task. */
  canIntegrate?: boolean;
}

export interface TaskComment {
  id: string;
  comment: string;
  editedAt: string | null;
  createdAt: string;
  updatedAt: string;
  user: TaskUser | null;
}

export interface TaskAttachmentItem {
  id: string;
  organizationId: string;
  taskId: string;
  originalName: string;
  fileName: string;
  storageKey: string;
  mimeType: string;
  fileSize: number;
  uploadedBy: number;
  url: string | null;
  attachmentType: AttachmentType;
  createdAt: string;
  updatedAt: string;
  uploader?: TaskUser | null;
}

export interface TaskActivityLog {
  id: string;
  actor: TaskUser | null;
  action: string;
  details: Record<string, unknown> | null;
  createdAt: string;
}

export interface TaskMemberInfo {
  id: string;
  userId: number;
  joinedAt: string;
  user?: TaskUser | null;
}

/** The server's summary of a task's required designs. Task-level Approve and Request Revision wait for it. */
export interface DesignGateSummary {
  requiredCount: number;
  approvedCount: number;
  blockingCount: number;
  /** Blocking designs whose latest version this viewer may decide now. */
  awaitingMyReviewCount: number;
  /** Blocking designs whose latest version was rejected or needs changes. */
  revisionRequiredCount: number;
  satisfied: boolean;
  /** Every required design was withdrawn by the assignee and none is active. Shown to reviewers; decides nothing. */
  allRequiredWithdrawn?: boolean;
  /** Each design that blocks approval, with the exact reason from the server. */
  blockingDesigns?: Array<{ name: string; reason: string }>;
}

export interface TaskReviewDetail {
  needsRevision?: boolean;
  designGate?: DesignGateSummary | null;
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
  taskType: TaskType;
  parentTaskId: string | null;
  departmentId: number | null;
  assigneeId: number | null;
  createdBy: number;
  updatedBy: number | null;
  createdAt: string;
  updatedAt: string;
  project: TaskProject | null;
  department: TaskDepartment | null;
  assignee: TaskUser | null;
  status: TaskStatusInfo;
  taskStatus: TaskStatusInfo;
  creator: TaskUser | null;
  updater: TaskUser | null;
  members: TaskMemberInfo[];
  subtasks: TaskSubtask[];
  comments: TaskComment[];
  attachments: TaskAttachmentItem[];
  activityTimeline: TaskActivityLog[];
  reviewTimeline: ReviewTimelineStep[];
  approval: ApprovalInfo;
  permissions: TaskReviewPermissions;
  summary: {
    subtaskCount: number;
    completedSubtasks: number;
    commentsCount: number;
    attachmentsCount: number;
    activityCount: number;
    memberCount: number;
  };
  taskMembers: {
    id: string;
    userId: number;
    joinedAt: string;
    user?: TaskUser;
  }[];
}
