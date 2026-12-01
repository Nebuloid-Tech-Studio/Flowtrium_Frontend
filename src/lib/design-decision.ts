/**
 * Whether the approval page offers Approve, Reject and Request changes for a design version.
 *
 * The server decides this per version (canDecide), using the same rule the decision endpoint enforces. The page does not
 * infer it from the task's review state, which is what hid the actions from reviewers of subtask designs that were never
 * submitted for task review.
 */
export interface DecidableVersion {
  approvalStatus: string | null;
  canDecide?: boolean;
}

export function canTakeDesignAction(version: DecidableVersion | null | undefined): boolean {
  return version?.approvalStatus === "PENDING_APPROVAL" && version.canDecide === true;
}

/** Minimum length of the reason given for changing an approved design. Matches the server's rule. */
export const REOPEN_REASON_MIN_LENGTH = 5;

/** Whether the reason is long enough to send when changing an approved design's decision. */
export function reopenReasonIsValid(reason: string): boolean {
  return reason.trim().length >= REOPEN_REASON_MIN_LENGTH;
}

/** Whether the page shows "Create Revision Subtask" for this version: the server flags it for this viewer. */
export function showsCreateRevision(version: { canCreateRevision?: boolean } | null | undefined): boolean {
  return version?.canCreateRevision === true;
}

/** Whether the page shows "Change decision" for this version: the server flags it for this viewer. */
export function showsChangeDecision(version: { canChangeDecision?: boolean } | null | undefined): boolean {
  return version?.canChangeDecision === true;
}

