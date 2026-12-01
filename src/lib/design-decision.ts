import type { DesignGateSummary } from "@/types/task";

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


export interface DesignGateNotice {
  title: string;
  body: string;
}

function countOf(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

/**
 * What the task's review card says in place of Approve and Request Revision while required designs are not approved.
 * Null when the designs do not block task-level review. The viewer's own review is named only when the server says the
 * viewer may decide one of the designs; everyone else is told the designs are still waiting.
 */
export function designGateNotice(gate: DesignGateSummary | null | undefined): DesignGateNotice | null {
  if (!gate || gate.satisfied || gate.blockingCount === 0) return null;
  const blocking = gate.blockingDesigns ?? [];
  const named = (reason: string) => blocking.filter((b) => b.reason === reason).map((b) => b.name).join(", ");
  if (gate.awaitingMyReviewCount > 0) {
    return {
      title: "Designs have been submitted to you for review.",
      body: `${countOf(gate.awaitingMyReviewCount, "design", "designs")} awaiting your review. Review the submitted designs before proceeding with task approval.`,
    };
  }
  if (gate.revisionRequiredCount > 0) {
    return {
      title: "Designs need revision.",
      body: `${countOf(gate.revisionRequiredCount, "design was", "designs were")} rejected or sent back for changes. Task review waits until the designs are approved.`,
    };
  }
  const outside = named("PENDING_OUTSIDE_REVIEW");
  if (outside) {
    return {
      title: "Designs cannot be decided yet.",
      body: `${outside} is still marked as awaiting a decision, but the task is not under review. Submit the task for review so it can be decided.`,
    };
  }
  const unsent = blocking.filter((b) => b.reason === "NOT_SUBMITTED").length;
  if (unsent > 0) {
    return {
      title: "Designs not submitted yet.",
      body: `${countOf(unsent, "required design has", "required designs have")} not been submitted. Task review waits until ${unsent === 1 ? "it is" : "they are"} submitted and approved.`,
    };
  }
  const other = named("AWAITING_OTHER_DECISION");
  if (other) {
    return {
      title: "Waiting for a decision on a design.",
      body: `${other} is awaiting a decision by another reviewer.`,
    };
  }
  return {
    title: "Waiting for design review.",
    body: "Task review waits until the required designs are approved.",
  };
}
