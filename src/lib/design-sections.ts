import type { DeliverableApprovalState } from "@/types/deliverable";

/**
 * Groups a task's designs by the status of their latest version, so each design sits in exactly one section.
 * A new version moves the design: once the revised version is pending again, it returns to Pending Approval.
 */

export type DesignSectionKey = "pending" | "approved" | "changes" | "rejected" | "drafts" | "other" | "removed" | "historical";

export const DESIGN_SECTION_TITLES: Record<DesignSectionKey, string> = {
  pending: "Pending Approval",
  approved: "Approved Designs",
  historical: "Previously Approved · Awaiting Resubmission",
  changes: "Revision Required",
  rejected: "Rejected Designs",
  drafts: "Drafts",
  other: "No Approval Needed",
  removed: "Removed Designs",
};

/** Display order of the sections. */
const SECTION_ORDER: DesignSectionKey[] = ["drafts", "pending", "historical", "approved", "changes", "rejected", "other", "removed"];

export interface SectionableDesign {
  historicalApproval?: boolean;
  id: string;
  /** Removed from the active submission: kept in history, never an active approval item. */
  withdrawn?: boolean;
  approvalStatus: DeliverableApprovalState | null;
  /**
   * What the design presents now: an open revision round or an undecided higher level overrides an approved record.
   * Falls back to the plain status below when absent, for any caller that has not loaded it.
   */
  effectiveApprovalStatus?: DeliverableApprovalState | null;
  latestVersion: {
    approvalStatus: DeliverableApprovalState | null;
    decisionComment?: string | null;
  } | null;
}

export function designSectionOf(design: SectionableDesign): DesignSectionKey {
  if (design.withdrawn) return "removed";
  if (design.historicalApproval && design.latestVersion?.approvalStatus !== "DRAFT") return "historical";
  const status = design.effectiveApprovalStatus ?? design.latestVersion?.approvalStatus ?? design.approvalStatus ?? null;
  switch (status) {
    case "PENDING_APPROVAL":
      return "pending";
    case "APPROVED":
      return "approved";
    case "CHANGES_REQUESTED":
      return "changes";
    case "REJECTED":
      return "rejected";
    case "DRAFT":
      return "drafts";
    default:
      // No status: a submitted design that needs no approval, or a design whose file has not arrived yet.
      return design.latestVersion ? "other" : "drafts";
  }
}

/** Returns the sections that have at least one design, in display order. Empty sections are left out. */
export function groupDesignsBySection<T extends SectionableDesign>(
  designs: T[],
): Array<{ key: DesignSectionKey; title: string; items: T[] }> {
  const buckets = new Map<DesignSectionKey, T[]>();
  for (const design of designs) {
    const key = designSectionOf(design);
    const bucket = buckets.get(key);
    if (bucket) bucket.push(design);
    else buckets.set(key, [design]);
  }
  return SECTION_ORDER.filter((key) => buckets.has(key)).map((key) => ({
    key,
    title: DESIGN_SECTION_TITLES[key],
    items: buckets.get(key)!,
  }));
}

/** What a review page says in place of a file the retention policy removed. */
export function expiredFileNotice(expiredAt: string): string {
  const on = new Date(expiredAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  return `This file was removed on ${on} under the file retention policy. Its feedback, comments and history are kept.`;
}

/**
 * The reviewer's words for a version that was sent back, shown on its card so the reason is easy to reach.
 * Null for any other status, or when no words were written.
 */
export function designFeedback(
  version: { approvalStatus: DeliverableApprovalState | null; decisionComment?: string | null } | null,
): { label: string; text: string } | null {
  if (!version) return null;
  const text = version.decisionComment?.trim();
  if (!text) return null;
  if (version.approvalStatus === "REJECTED") return { label: "Rejection reason", text };
  if (version.approvalStatus === "CHANGES_REQUESTED") return { label: "Feedback", text };
  return null;
}

/**
 * Whether the card offers Review (or History, once submitted). A removed design never offers it: its history is read-only.
 */
export function showsReviewAction(
  design: { requiresApproval: boolean; withdrawn?: boolean },
  isDraftVersion: boolean,
  submitted: boolean,
): boolean {
  return design.requiresApproval && !design.withdrawn && (!isDraftVersion || submitted);
}

/**
 * The label for the action `showsReviewAction` offers. "Review" names what an authorized reviewer may do there
 * (approve, reject or request changes): the server decides that with `canDecide`, so it is never shown to someone who
 * cannot act. Everyone else, above all the employee looking at their own submitted work, is told plainly that the
 * page only shows the design. Once a correction is being drafted, the page is read-only history for anyone.
 */
export function reviewActionLabel(submitted: boolean, canDecide?: boolean): string {
  if (submitted) return "History";
  return canDecide ? "Review" : "View Design";
}
