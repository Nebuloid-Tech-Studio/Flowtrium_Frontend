import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { assignmentText, decisionText, reviewText, versionLabel } from "./work-history";

describe("work history wording", () => {
  it("numbers submitted versions, and not a draft that was never submitted", () => {
    assert.equal(versionLabel(2), "v2");
    assert.equal(versionLabel(-1), "Unsubmitted draft");
  });

  it("says where each decision was made and by whom", () => {
    assert.equal(
      decisionText({ stage: "SUBTASK", decision: "APPROVED", by: { name: "Asha" } }),
      "Approved on the subtask by Asha",
    );
    assert.equal(
      decisionText({ stage: "PARENT", decision: "REJECTED", by: { name: "Omar" } }),
      "Rejected on the parent task by Omar",
    );
    assert.equal(decisionText({ stage: "TASK", decision: "CHANGES_REQUESTED", by: null }), "Changes requested");
  });

  it("tells an assignment from a reassignment", () => {
    assert.equal(assignmentText({ from: null, to: { name: "Asha" } }), "Assigned to Asha");
    assert.equal(assignmentText({ from: { name: "Asha" }, to: { name: "Ben" } }), "Reassigned from Asha to Ben");
    assert.equal(assignmentText({ from: { name: "Asha" }, to: null }), "Taken from Asha");
  });

  it("words submissions and send-backs of work without designs", () => {
    assert.equal(reviewText({ kind: "SUBMITTED_FOR_REVIEW", by: { name: "Asha" } }), "Submitted for review by Asha");
    assert.equal(reviewText({ kind: "REJECTED", by: { name: "Omar" } }), "Sent back for changes by Omar");
  });
});
