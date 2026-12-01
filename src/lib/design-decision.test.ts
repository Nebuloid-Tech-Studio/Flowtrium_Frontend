import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  canTakeDesignAction,
  reopenReasonIsValid,
  showsChangeDecision,
  showsCreateRevision,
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

  it("shows Create Revision Subtask only when the server flags the version", () => {
    assert.equal(showsCreateRevision({ canCreateRevision: true }), true);
    assert.equal(showsCreateRevision({ canCreateRevision: false }), false);
    assert.equal(showsCreateRevision({}), false);
    assert.equal(showsCreateRevision(null), false);
  });

  it("shows Change decision only when the server flags the version, never from the status alone", () => {
    assert.equal(showsChangeDecision({ canChangeDecision: true }), true);
    assert.equal(showsChangeDecision({ canChangeDecision: false }), false);
    assert.equal(showsChangeDecision(undefined), false);
  });
});
