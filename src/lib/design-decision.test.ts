import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { canTakeDesignAction } from "./design-decision";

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
