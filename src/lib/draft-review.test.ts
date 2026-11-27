import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { reviewPageTools } from "./draft-review";
import { canTakeDesignAction } from "./design-decision";

describe("the review page on a draft", () => {
  it("offers no comments, annotations or review actions, even to someone who may comment", () => {
    assert.deepEqual(reviewPageTools("DRAFT", true), { annotate: false, comments: false });
    assert.equal(canTakeDesignAction({ approvalStatus: "DRAFT", canDecide: false }), false);
    // Not even if a decision flag were wrongly set.
    assert.equal(canTakeDesignAction({ approvalStatus: "DRAFT", canDecide: true }), false);
  });

  it("keeps them for submitted versions", () => {
    for (const status of ["PENDING_APPROVAL", "APPROVED", "REJECTED", "CHANGES_REQUESTED", null]) {
      assert.deepEqual(reviewPageTools(status, true), { annotate: true, comments: true });
    }
    assert.deepEqual(reviewPageTools("APPROVED", false), { annotate: false, comments: true });
  });
});
