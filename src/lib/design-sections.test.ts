import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  designFeedback,
  designSectionOf,
  expiredFileNotice,
  groupDesignsBySection,
  reviewActionLabel,
  showsReviewAction,
} from "./design-sections";
import type { DeliverableApprovalState } from "@/types/deliverable";

type Status = DeliverableApprovalState | null;

// A design as the list returns it: its own status plus the latest version's status and reviewer comment.
function design(
  id: string,
  versionStatus: Status,
  comment: string | null = null,
  ownStatus: Status = versionStatus,
  effectiveApprovalStatus?: Status,
) {
  return {
    id,
    approvalStatus: ownStatus,
    effectiveApprovalStatus,
    latestVersion: { approvalStatus: versionStatus, decisionComment: comment },
  };
}

function idsBySection(designs: ReturnType<typeof design>[]) {
  return Object.fromEntries(groupDesignsBySection(designs).map((s) => [s.key, s.items.map((d) => d.id)]));
}

describe("design sections", () => {
  it("places mixed statuses into their own sections, in display order", () => {
    const sections = groupDesignsBySection([
      design("a", "APPROVED"),
      design("b", "PENDING_APPROVAL"),
      design("c", "CHANGES_REQUESTED"),
      design("d", "REJECTED"),
      design("e", "DRAFT"),
      design("f", "PENDING_APPROVAL"),
    ]);
    assert.deepEqual(
      sections.map((s) => [s.key, s.title, s.items.length]),
      [
        ["drafts", "Drafts", 1],
        ["pending", "Pending Approval", 2],
        ["approved", "Approved Designs", 1],
        ["changes", "Revision Required", 1],
        ["rejected", "Rejected Designs", 1],
      ],
    );
  });

  it("follows the effective status, not the preserved approved record, once a higher level or a revision round overrides it", () => {
    assert.equal(designSectionOf(design("a", "APPROVED", null, "APPROVED", "REJECTED")), "rejected");
    assert.equal(designSectionOf(design("a", "APPROVED", null, "APPROVED", "CHANGES_REQUESTED")), "changes");
    assert.equal(designSectionOf(design("a", "APPROVED", null, "APPROVED", "PENDING_APPROVAL")), "pending");
    assert.equal(designSectionOf(design("a", "APPROVED", null, "APPROVED", "APPROVED")), "approved");
    // No effective status loaded: falls back to the plain status, unaffected.
    assert.equal(designSectionOf(design("a", "APPROVED")), "approved");
  });

  it("hides sections that have no designs", () => {
    const sections = groupDesignsBySection([design("a", "APPROVED")]);
    assert.deepEqual(sections.map((s) => s.key), ["approved"]);
  });

  it("shows every design in Rejected Designs when all designs are rejected", () => {
    assert.deepEqual(idsBySection([design("a", "REJECTED"), design("b", "REJECTED")]), {
      rejected: ["a", "b"],
    });
  });

  it("shows every design in Changes Requested when all designs require changes", () => {
    assert.deepEqual(idsBySection([design("a", "CHANGES_REQUESTED"), design("b", "CHANGES_REQUESTED")]), {
      changes: ["a", "b"],
    });
  });

  it("moves a revised design back into Pending Approval once its new version is submitted", () => {
    // The design was requested to change; the new version is pending, while the design's own status may lag behind.
    const revised = design("a", "PENDING_APPROVAL", null, "CHANGES_REQUESTED");
    assert.equal(designSectionOf(revised), "pending");
    assert.deepEqual(idsBySection([revised]), { pending: ["a"] });
  });

  it("uses the latest version's status when the design's own status is older", () => {
    assert.equal(designSectionOf(design("a", "APPROVED", null, "PENDING_APPROVAL")), "approved");
  });

  it("puts a design with no version, or no approval status, in Drafts", () => {
    assert.equal(designSectionOf({ id: "a", approvalStatus: null, latestVersion: null }), "drafts");
  });

  it("does not call a submitted design that needs no approval a draft", () => {
    assert.equal(designSectionOf(design("a", null)), "other");
  });

  it("lists each design in exactly one section, with no duplicates", () => {
    const designs = [
      design("a", "APPROVED"),
      design("b", "PENDING_APPROVAL"),
      design("c", "CHANGES_REQUESTED"),
      design("d", "REJECTED"),
      design("e", null),
      design("f", "DRAFT"),
    ];
    const listed = groupDesignsBySection(designs).flatMap((s) => s.items.map((d) => d.id));
    assert.equal(listed.length, designs.length);
    assert.deepEqual([...new Set(listed)].sort(), designs.map((d) => d.id).sort());
  });

  it("returns no sections when there are no designs", () => {
    assert.deepEqual(groupDesignsBySection([]), []);
  });
});

describe("a file removed under retention", () => {
  it("says when it was removed and that the history is kept", () => {
    const notice = expiredFileNotice("2026-11-27T10:00:00Z");
    assert.match(notice, /removed on 27 Nov 2026/);
    assert.match(notice, /feedback, comments and history are kept/);
  });
});

describe("design feedback", () => {
  it("gives a rejection reason for a rejected version that has one", () => {
    assert.deepEqual(designFeedback({ approvalStatus: "REJECTED", decisionComment: "  Wrong brand colour  " }), {
      label: "Rejection reason",
      text: "Wrong brand colour",
    });
  });

  it("gives the revision feedback for a version whose changes were requested", () => {
    assert.deepEqual(designFeedback({ approvalStatus: "CHANGES_REQUESTED", decisionComment: "Larger logo" }), {
      label: "Feedback",
      text: "Larger logo",
    });
  });

  it("gives nothing for an approved or pending version, or when no words were written", () => {
    assert.equal(designFeedback({ approvalStatus: "APPROVED", decisionComment: "Looks good" }), null);
    assert.equal(designFeedback({ approvalStatus: "PENDING_APPROVAL", decisionComment: "x" }), null);
    assert.equal(designFeedback({ approvalStatus: "REJECTED", decisionComment: "   " }), null);
    assert.equal(designFeedback(null), null);
  });
});

// A removed design is never an active item: it sits in its own collapsed section, last, whatever its last status was.
describe("removed designs", () => {
  it("groups a removed design as removed, even when its last decision was an approval", () => {
    const removed = { ...design("r", "APPROVED"), withdrawn: true };
    assert.equal(designSectionOf(removed), "removed");
  });

  it("keeps removed designs out of pending and approved, and lists the section last", () => {
    const groups = groupDesignsBySection([
      { ...design("p", "PENDING_APPROVAL"), withdrawn: false },
      { ...design("r", "PENDING_APPROVAL"), withdrawn: true },
      design("a", "APPROVED"),
    ]);
    assert.deepEqual(groups.map((g) => g.key), ["pending", "approved", "removed"]);
    assert.deepEqual(groups.find((g) => g.key === "pending")?.items.map((d) => d.id), ["p"]);
  });
});

describe("the Review action", () => {
  it("is never offered for a removed design, whatever its last status was", () => {
    assert.equal(showsReviewAction({ requiresApproval: true, withdrawn: true }, false, true), false);
    assert.equal(showsReviewAction({ requiresApproval: true, withdrawn: true }, false, false), false);
  });

  it("is offered for an active submitted design that needs a decision", () => {
    assert.equal(showsReviewAction({ requiresApproval: true, withdrawn: false }, false, false), true);
    assert.equal(showsReviewAction({ requiresApproval: false }, false, false), false);
  });

  it("is labelled Review only for someone who may decide it; everyone else is told it only shows the design", () => {
    assert.equal(reviewActionLabel(false, true), "Review");
    assert.equal(reviewActionLabel(false, false), "View Design");
    assert.equal(reviewActionLabel(false, undefined), "View Design");
    // Once a correction is being drafted, the page is read-only history for anyone, reviewer included.
    assert.equal(reviewActionLabel(true, true), "History");
    assert.equal(reviewActionLabel(true, false), "History");
  });
});

 it("separates historical approval from current revision readiness", () => {
  const approved = design("historical", "APPROVED");
  assert.equal(designSectionOf({ ...approved, historicalApproval: true }), "historical");
  assert.equal(designSectionOf({ ...approved, effectiveApprovalStatus: "CHANGES_REQUESTED" }), "changes");
 });
