/** The history of one task or subtask, read from the stored records. Reassigning the work changes none of it. */

export interface HistoryPerson {
  /** Null for someone whose account was removed; their name stays with what they did. */
  id: number | null;
  name: string;
}

export interface HistoryDecision {
  stage: "TASK" | "SUBTASK" | "PARENT";
  decision: string;
  by: HistoryPerson | null;
  at: string;
  comment: string | null;
}

export interface HistoryVersion {
  versionId: string;
  deliverableId: string;
  taskId: string;
  versionNumber: number;
  originalName: string;
  madeBy: HistoryPerson | null;
  submittedBy: HistoryPerson | null;
  submittedAt: string | null;
  decisions: HistoryDecision[];
}

export interface HistoryRevision {
  round: number;
  versionNumber: number | null;
  requestedBy: HistoryPerson | null;
  at: string;
  assignee: HistoryPerson | null;
  /** Who had the work just before this round, when it changed hands with the request. Null when it was kept. */
  previousAssignee: HistoryPerson | null;
  feedback: string | null;
  instructions: string | null;
}

export interface HistoryDesign {
  canonicalDeliverableId: string;
  name: string;
  versions: HistoryVersion[];
  revisions: HistoryRevision[];
}

export interface HistoryAssignment {
  at: string;
  by: HistoryPerson | null;
  from: HistoryPerson | null;
  to: HistoryPerson | null;
}

export interface WorkHistory {
  taskId: string;
  title: string;
  /** The work was given to someone else: only the viewer's own contributions are here. */
  ownContributionsOnly: boolean;
  currentAssignee: HistoryPerson | null;
  originalContributor: HistoryPerson | null;
  latestContributor: HistoryPerson | null;
  canReassign: boolean;
  /** The work was sent back as a whole and may be given out again now. Designs carry their own flag. */
  canRequestRevision: boolean;
  assignees: Array<{ id: number; name: string }>;
  assignments: HistoryAssignment[];
  reviews: Array<{ kind: string; at: string; by: HistoryPerson | null; comment: string | null }>;
  revisions: HistoryRevision[];
  designs: HistoryDesign[];
}

export interface RevisionRequest {
  deliverableId?: string | null;
  versionId?: string | null;
  /** Left out to keep the current assignee. */
  assigneeId?: number | null;
  instructions?: string | null;
}

export interface RevisionResult {
  taskId: string;
  assigneeId: number;
  round: number;
  created: boolean;
}
