export type DeliveryType = "FILE" | "DESIGN" | "LINK";

export type DeliverableApprovalState =
  | "DRAFT"
  | "PENDING_APPROVAL"
  | "CHANGES_REQUESTED"
  | "APPROVED"
  | "REJECTED";

export interface DeliverableUser {
  id: number;
  name: string;
  email: string;
  avatar: string | null;
}

export interface DeliverableVersion {
  id: string;
  deliverableId: string;
  versionNumber: number;
  deliveryType: DeliveryType;
  originalName: string;
  fileName: string | null;
  storageKey: string | null;
  mimeType: string | null;
  fileSize: number | null;
  url: string | null;
  approvalStatus: DeliverableApprovalState | null;
  /** Set when the retention policy removed the stored file. The version, its feedback and history remain. */
  fileExpiredAt?: string | null;
  /** Whether the person viewing may approve, reject or request changes on this version (decided by the server). */
  canDecide?: boolean;
  uploadedBy: number;
  uploader: DeliverableUser | null;
  submittedBy: number | null;
  submitter: DeliverableUser | null;
  decidedBy: number | null;
  decider: DeliverableUser | null;
  decisionComment: string | null;
  decidedAt: string | null;
  submittedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DeliverableAnnotation {
  id: string;
  versionId: string;
  userId: number;
  user: DeliverableUser | null;
  x: number;
  y: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDeliverableAnnotationPayload {
  x: number;
  y: number;
  comment: string;
}

export interface DeliverableListItem {
  id: string;
  taskId: string;
  name: string;
  description: string | null;
  requiresApproval: boolean;
  deliveryType: DeliveryType | null;
  approvalStatus: DeliverableApprovalState | null;
  latestVersionNumber: number | null;
  latestVersion: DeliverableVersion | null;
  /** While the latest version you can see is your draft: what was submitted before it, with its feedback. */
  lastSubmittedVersion?: DeliverableVersion | null;
  sortOrder: number | null;
  createdBy: number;
  updatedBy: number | null;
  createdAt: string;
  updatedAt: string;
}

export type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export interface ApprovalTask {
  id: string;
  title: string;
  description: string | null;
  priority: TaskPriority;
  deadline: string | null;
  projectId: string;
  project: { id: string; name: string } | null;
  assignee: { id: number; name: string; email: string; avatar: string | null } | null;
  status: { id: string; name: string; color: string; isCompleted?: boolean };
  taskType: "TASK" | "SUBTASK";
}

export interface ApprovalListItem {
  id: string;
  taskId: string;
  deliverableId: string;
  name: string;
  description: string | null;
  requiresApproval: boolean;
  deliveryType: DeliveryType | null;
  approvalStatus: DeliverableApprovalState | null;
  latestVersionNumber: number | null;
  latestVersion: DeliverableVersion | null;
  task: ApprovalTask;
  createdAt: string;
  updatedAt: string;
}

export interface ApprovalsPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApprovalsSummary {
  pendingReview: number;
  dueToday: number;
  overdue: number;
  approved: number;
  rejected: number;
  total: number;
}

export interface ApprovalsListResponse {
  items: ApprovalListItem[];
  pagination: ApprovalsPagination;
  summary: ApprovalsSummary;
  statusCounts: Record<string, number>;
}
