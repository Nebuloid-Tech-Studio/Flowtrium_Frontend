import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  canMarkComplete,
  canReopen,
  lifecycleErrorOf,
  listQueryFor,
  noEligibleProjectMessage,
  ONGOING_FILTERS,
  pageWithin,
  PROJECT_TABS,
  shownProjectStatus,
  targetStatus,
} from "./project-lifecycle";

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

describe("the Projects page tabs", () => {
  it("has Ongoing first, with the status filters inside it", () => {
    assert.deepEqual(PROJECT_TABS.map((tab) => tab.label), ["Ongoing", "Completed", "Archived"]);
    assert.equal(PROJECT_TABS[0].key, "ongoing");
    assert.deepEqual(ONGOING_FILTERS.map((f) => f.label), ["All", "Active", "On Hold", "Delayed"]);
  });

  it("asks for the tab, adding a status only within Ongoing", () => {
    assert.deepEqual(listQueryFor("ongoing", "All"), { lifecycle: "ongoing" });
    assert.deepEqual(listQueryFor("ongoing", "On Hold"), { lifecycle: "ongoing", status: "ON_HOLD" });
    assert.deepEqual(listQueryFor("completed", "Delayed"), { lifecycle: "completed" });
    assert.deepEqual(listQueryFor("archived", "Active"), { lifecycle: "archived" });
  });

  // Regression: a project completed through a custom status still said Active and offered Mark complete.
  it("offers Reopen, not Mark complete, when the server says the project is completed", () => {
    const shown = shownProjectStatus("ACTIVE", "completed");
    assert.equal(shown, "COMPLETED");
    assert.equal(canReopen(shown), true);
    assert.equal(canMarkComplete(shown), false);
  });

  it("keeps the project's own status while it is ongoing, or when the server sends no lifecycle", () => {
    assert.equal(shownProjectStatus("ON_HOLD", "ongoing"), "ON_HOLD");
    assert.equal(shownProjectStatus("ACTIVE", undefined), "ACTIVE");
    assert.equal(shownProjectStatus("COMPLETED", "archived"), "ARCHIVED");
  });

  it("steps back when the current page no longer exists", () => {
    assert.equal(pageWithin(3, 2), 2);
    assert.equal(pageWithin(2, 0), 1);
    assert.equal(pageWithin(1, 4), 1);
  });
});

describe("a new task with no project to offer", () => {
  it("says why for each reason", () => {
    const reasons = ["NOT_ALLOWED", "NO_PROJECTS", "NONE_ASSIGNED", "ALL_CLOSED"] as const;
    const messages = reasons.map((reason) => noEligibleProjectMessage(reason));
    assert.equal(new Set(messages).size, reasons.length);
    assert.match(noEligibleProjectMessage("ALL_CLOSED"), /completed or archived/);
    assert.ok(noEligibleProjectMessage(null).length > 0);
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
