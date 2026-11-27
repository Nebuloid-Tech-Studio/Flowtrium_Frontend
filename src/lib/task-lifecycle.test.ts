import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildWorkflowProgress } from "./review-workflow";
import { displayStatus, lifecycleProgress } from "./task-lifecycle";

// A rejected task is stored as "Assigned". Every view must still say Revision Required, at 40%.
const assigned = { id: "s", name: "Assigned", color: "#3B82F6", isCompleted: false };
const assignee = { id: 7, name: "Asha" };

describe("returned work in lists, subtask rows and detail views", () => {
  const row = { status: assigned, assignee, needsRevision: true };

  it("shows 40% and Revision Required in a list or subtask row", () => {
    assert.equal(lifecycleProgress(row), 40);
    assert.equal(displayStatus(row)?.name, "Revision Required");
  });

  it("agrees with the detail page, which reads the same return from the review timeline", () => {
    const detail = buildWorkflowProgress({
      status: assigned,
      assignee,
      steps: [
        { title: "Task Assigned", state: "done", completedAt: null, user: null },
        { title: "Review", state: "sent_back", completedAt: null, user: null },
        { title: "Task Assigned", state: "current", completedAt: null, user: null },
      ],
    });
    assert.equal(detail.percent, lifecycleProgress(row));
    assert.equal(detail.stages[2].label, displayStatus(row)?.name);
  });

  it("leaves a newly assigned task at 20% with its own status", () => {
    const fresh = { status: assigned, assignee, needsRevision: false };
    assert.equal(lifecycleProgress(fresh), 20);
    assert.equal(displayStatus(fresh)?.name, "Assigned");
  });

  it("never relabels or lowers completed work", () => {
    const done = { status: { ...assigned, name: "Completed", isCompleted: true }, assignee, needsRevision: true };
    assert.equal(lifecycleProgress(done), 100);
    assert.equal(displayStatus(done)?.name, "Completed");
  });
});
