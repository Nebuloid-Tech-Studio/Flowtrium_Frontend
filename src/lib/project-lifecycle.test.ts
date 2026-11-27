import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { canMarkComplete, canReopen, lifecycleErrorOf, targetStatus } from "./project-lifecycle";

describe("project status actions", () => {
  // Regression: the project table holds "completed" in lower case, and a check for "COMPLETED" never matched.
  it("never offers Mark complete on a completed project, in either spelling", () => {
    for (const status of ["completed", "COMPLETED"]) {
      assert.equal(canMarkComplete(status), false);
      assert.equal(canReopen(status), true);
    }
  });

  it("offers Mark complete on open projects and not on archived ones", () => {
    for (const status of ["on-track", "at-risk", "delayed", "on-hold", "draft", "ACTIVE", "ON_HOLD", "DELAYED"]) {
      assert.equal(canMarkComplete(status), true, status);
      assert.equal(canReopen(status), false, status);
    }
    assert.equal(canMarkComplete("archived"), false);
    assert.equal(canMarkComplete("ARCHIVED"), false);
    assert.equal(canMarkComplete(null), false);
  });

  it("asks the server for the right status", () => {
    assert.equal(targetStatus("complete"), "COMPLETED");
    assert.equal(targetStatus("reopen"), "ACTIVE");
  });
});

describe("a refused completion", () => {
  it("shows the server's explanation and each open item", () => {
    const error = lifecycleErrorOf(
      {
        message: "This project can't be completed yet. Complete 1 task.",
        blockers: {
          tasks: [
            { title: "Landing page", taskType: "TASK", status: "Under Review" },
            { title: "Hero", taskType: "SUBTASK", status: "Assigned" },
          ],
          approvals: [{ name: "Banner", taskTitle: "Landing page" }],
        },
      },
      "complete",
    );
    assert.match(error.message, /can't be completed yet/);
    assert.deepEqual(error.items, [
      'Task "Landing page": Under Review',
      'Subtask "Hero": Assigned',
      'Design "Banner" on "Landing page": waiting for approval',
    ]);
  });

  it("falls back to a plain message", () => {
    assert.deepEqual(lifecycleErrorOf(undefined, "reopen"), {
      message: "The project could not be reopened.",
      items: [],
    });
  });
});
