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
  /** The assignee may remove this rejected or changes-requested design from the submission. Server-decided. */
  canRemove?: boolean;
  /** The parent task's assignee may upload a corrected version of this rejected subtask design. Server-decided. */
  canRevise?: boolean;
  /** The parent task's assignee may return this subtask to its original contributor. Server-decided. */
  canReturn?: boolean;
  /** The assignee may withdraw this design from review. Server-decided. */
  canWithdraw?: boolean;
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
  /** May change an approval that was already given: reopen for review, request changes or reject. Decided by the server. */
  canChangeDecision?: boolean;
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
  /** Removed from the active submission (no longer a required approval). Its history is kept. */
  withdrawn?: boolean;
  /** The assignee may remove this design: it has no versions at all. */
  canDeleteEmpty?: boolean;
  /** The assignee may upload the required design that was never submitted (the review waits for it). */
  canUploadUnsubmitted?: boolean;
  /** The assignee may submit this never-submitted required design, with their draft, while the task is in review. */
  canSubmitUnsubmitted?: boolean;
  /** Who contributed, from the persisted submission records (never from the current assignee). */
  attribution?: {
    originalContributor: string | null;
    latestSubmittedBy: string | null;
    latestContributor?: string | null;
  };
  /** May ask for a revision of this sent-back design, keeping or changing its assignee. Server-decided. */
  canRequestRevision?: boolean;
  /** The design comes from a subtask: it is corrected there and added here again as its next version. */
  fromSubtask?: boolean;
  originSubtaskId?: string | null;
  /** The revision this design waits for, until its corrected version is submitted. */
  revisionRequest?: {
    at: string;
    round: number;
    versionNumber: number | null;
    feedback: string | null;
    instructions: string | null;
    /** The decision that opened this round: the design's own rejection, or a higher level's. */
    decision: DeliverableApprovalState | null;
  } | null;
  description: string | null;
  requiresApproval: boolean;
  deliveryType: DeliveryType | null;
  approvalStatus: DeliverableApprovalState | null;
  /**
   * What this design presents now: `approvalStatus` above stays its own latest decision, preserved as history, even
   * while this reflects an open revision round or an undecided higher level (a subtask design integrated into its
   * parent task). Badges, grouping and counts should read this; a version's own historical decision should not.
   */
  effectiveApprovalStatus?: DeliverableApprovalState | null;
  historicalApproval?: boolean;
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

export type ApprovalView = "ALL" | "MY_REVIEWS" | "MY_SUBMISSIONS";
export type ApprovalCard = "AWAITING_MY_REVIEW" | "DUE_TODAY" | "OVERDUE" | "RECENTLY_APPROVED";
export type ApprovalSort = "NEWEST" | "OLDEST" | "URGENCY";

export interface ApprovalTask {
  id: string;
  title: string;
  priority: TaskPriority;
  deadline: string | null;
  projectId: string;
  project: { id: string; name: string } | null;
  projectState: "ongoing" | "completed" | "archived";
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
  /** What this design presents now. See `DeliverableListItem.effectiveApprovalStatus`. */
  effectiveApprovalStatus?: DeliverableApprovalState | null;
  latestVersionNumber: number | null;
  latestVersion: DeliverableVersion | null;
  task: ApprovalTask;
  /** Whether the person viewing may decide it now (decided by the server). */
  canDecide: boolean;
  /** A stored "pending" design can be decided only while this is true. */
  inActiveReview: boolean;
  submittedBy: number | null;
  submitter: DeliverableUser | null;
  submittedAt: string | null;
  decidedBy: number | null;
  decider: DeliverableUser | null;
  decidedAt: string | null;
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
  awaitingMyReview: number;
  dueToday: number;
  overdue: number;
  recentlyApproved: number;
}

export interface ApprovalsListResponse {
  items: ApprovalListItem[];
  pagination: ApprovalsPagination;
  summary: ApprovalsSummary;
  /** The projects that have a record the viewer can see here. */
  projects: Array<{ id: string; name: string }>;
  statusCounts: Record<string, number>;
}

/** A rejected or sent-back design of one of this task's subtasks, for its assignee to revise from this task's page. */
export interface SubtaskRevisionItem {
  subtaskId: string;
  subtaskTitle: string;
  design: DeliverableListItem;
}
