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
