import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isShownOverdue, REVISION_KEY, statusFiltersFor, TASK_TABS, taskListQuery, type TaskListCounts } from "./task-list";

const counts: TaskListCounts = {
  total: 6,
  ongoing: 4,
  completed: 2,
  overdue: 1,
  statuses: [
    { id: "assigned", name: "Assigned", color: "#000", completed: false, count: 1 },
    { id: "review", name: "Under Review", color: "#000", completed: false, count: 2 },
    { id: REVISION_KEY, name: "Revision Required", color: "#000", completed: false, count: 1 },
    { id: "done", name: "Completed", color: "#000", completed: true, count: 2 },
  ],
};

describe("task tabs", () => {
  it("has Ongoing first", () => {
    assert.deepEqual(TASK_TABS.map((tab) => tab.key), ["ongoing", "completed"]);
  });

  it("keeps Under Review and Revision Required within Ongoing", () => {
    assert.deepEqual(statusFiltersFor(counts, "ongoing").map((s) => s.name), [
      "Assigned",
      "Under Review",
      "Revision Required",
    ]);
    assert.deepEqual(statusFiltersFor(counts, "completed").map((s) => s.name), ["Completed"]);
    assert.deepEqual(statusFiltersFor(null, "ongoing"), []);
  });

  it("asks for returned work by workflow, and any other status by its id", () => {
    assert.deepEqual(taskListQuery("ongoing", "All"), { completion: "ongoing" });
    assert.deepEqual(taskListQuery("ongoing", REVISION_KEY), { completion: "ongoing", workflow: "revision" });
    assert.deepEqual(taskListQuery("completed", "done"), { completion: "completed", statusId: "done" });
  });
});

describe("an overdue deadline", () => {
  it("is never shown for completed work", () => {
    assert.equal(isShownOverdue("2020-01-01", true, "2026-11-27"), false);
    assert.equal(isShownOverdue("2026-11-26", false, "2026-11-27"), true);
  });

  it("starts the day after the deadline", () => {
    assert.equal(isShownOverdue("2026-11-27", false, "2026-11-27"), false);
    assert.equal(isShownOverdue(null, false, "2026-11-27"), false);
  });
});
