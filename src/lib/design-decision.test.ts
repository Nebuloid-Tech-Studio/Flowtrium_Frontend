import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { DesignGateSummary } from "@/types/task";
import {
  canTakeDesignAction,
  designGateNotice,
  reopenReasonIsValid,
  showsChangeDecision,
  showsRequestRevision,
} from "./design-decision";

// Regression: reviewers of a subtask design were shown no action, because the page required the task to be under review.
// The server now says per version whether this viewer may decide it, and the page follows that answer.
describe("design decision actions", () => {
  it("offers Approve, Reject and Request changes to a viewer the server allows, with no task review needed", () => {
    assert.equal(canTakeDesignAction({ approvalStatus: "PENDING_APPROVAL", canDecide: true }), true);
  });

  it("does not offer actions to a viewer the server does not allow", () => {
    assert.equal(canTakeDesignAction({ approvalStatus: "PENDING_APPROVAL", canDecide: false }), false);
    assert.equal(canTakeDesignAction({ approvalStatus: "PENDING_APPROVAL" }), false);
  });

  it("does not offer actions on a version that is no longer pending", () => {
    assert.equal(canTakeDesignAction({ approvalStatus: "APPROVED", canDecide: true }), false);
    assert.equal(canTakeDesignAction({ approvalStatus: "REJECTED", canDecide: true }), false);
  });

  it("offers nothing when there is no version", () => {
    assert.equal(canTakeDesignAction(null), false);
    assert.equal(canTakeDesignAction(undefined), false);
  });
});

describe("approved and rejected design actions", () => {
  it("requires a reason of at least five characters once trimmed", () => {
    assert.equal(reopenReasonIsValid("   "), false);
    assert.equal(reopenReasonIsValid("ok"), false);
    assert.equal(reopenReasonIsValid("  fix it  "), true);
  });

  it("shows Request Revision only when the server flags the design, and on its latest version only", () => {
    const design = { canRequestRevision: true, latestVersionNumber: 2 };
    assert.equal(showsRequestRevision(design, { versionNumber: 2 }), true);
    assert.equal(showsRequestRevision(design, { versionNumber: 1 }), false);
    assert.equal(showsRequestRevision(design, null), false);
    assert.equal(showsRequestRevision({ latestVersionNumber: 2 }, { versionNumber: 2 }), false);
  });

  it("shows Change decision only when the server flags the version, never from the status alone", () => {
    assert.equal(showsChangeDecision({ canChangeDecision: true }), true);
    assert.equal(showsChangeDecision({ canChangeDecision: false }), false);
    assert.equal(showsChangeDecision(undefined), false);
  });
});

describe("task-level review waits for required designs", () => {
  const gate = (over: Partial<DesignGateSummary> = {}): DesignGateSummary => ({
    requiredCount: 2,
    approvedCount: 0,
    blockingCount: 2,
    awaitingMyReviewCount: 0,
    revisionRequiredCount: 0,
    satisfied: false,
    ...over,
  });

  it("shows no notice when every required design is approved, or there are none", () => {
    assert.equal(designGateNotice(gate({ satisfied: true, blockingCount: 0, approvedCount: 2 })), null);
    assert.equal(designGateNotice(null), null);
  });

  it("tells the reviewer their designs are waiting, with the accurate count and singular/plural wording", () => {
    const two = designGateNotice(gate({ awaitingMyReviewCount: 2 }));
    assert.equal(two?.title, "Designs have been submitted to you for review.");
    assert.match(two?.body ?? "", /^2 designs awaiting your review\./);
    const one = designGateNotice(gate({ awaitingMyReviewCount: 1, blockingCount: 1, requiredCount: 1 }));
    assert.match(one?.body ?? "", /^1 design awaiting your review\./);
  });

  it("names the reviewer's own designs first, even when others are rejected", () => {
    const mixed = designGateNotice(gate({ awaitingMyReviewCount: 1, revisionRequiredCount: 1 }));
    assert.equal(mixed?.title, "Designs have been submitted to you for review.");
  });

  it("reports rejected or changes-requested designs as needing revision, not as pending review", () => {
    const rejected = designGateNotice(gate({ revisionRequiredCount: 1, blockingCount: 1, requiredCount: 1 }));
    assert.equal(rejected?.title, "Designs need revision.");
    assert.match(rejected?.body ?? "", /^1 design was rejected/);
    assert.equal(rejected?.title.includes("submitted to you"), false);
  });

  it("names the exact reason when a design is pending outside an active review", () => {
    const notice = designGateNotice({
      ...gate(),
      blockingDesigns: [{ name: "Poster", reason: "PENDING_OUTSIDE_REVIEW" }],
    });
    assert.equal(notice?.title, "Designs cannot be decided yet.");
    assert.match(notice?.body ?? "", /^Poster is still marked/);
  });

  it("gives everyone else a neutral waiting message with no review instruction", () => {
    const other = designGateNotice(gate());
    assert.equal(other?.title, "Waiting for design review.");
    assert.equal(other?.body.includes("Review the submitted"), false);
  });
});

describe("an unsubmitted required design is named and resolvable", () => {
  it("names the design and says what resolves it", () => {
    const notice = designGateNotice({
      requiredCount: 1,
      approvedCount: 0,
      blockingCount: 1,
      awaitingMyReviewCount: 0,
      revisionRequiredCount: 0,
      satisfied: false,
      blockingDesigns: [{ name: "Empty design", reason: "NOT_SUBMITTED" }],
    });
    assert.equal(notice?.title, "A required design has not been submitted.");
    assert.match(notice?.body ?? "", /^Empty design: upload it and submit it for review, or remove it/);
  });
});
