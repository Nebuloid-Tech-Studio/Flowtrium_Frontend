import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { notificationTaskPath } from "./notification-link";

// Regression: a subtask notification opened the task route with the subtask's id, which is not a task page for the
// recipient. It must open the subtask itself, under its parent.
describe("notification links", () => {
  it("opens an assigned subtask directly, under its parent task", () => {
    assert.equal(
      notificationTaskPath({ taskId: "sub-1", parentTaskId: "parent-1" }),
      "/tasks/parent-1/subtasks/sub-1",
    );
  });

  it("opens a task notification at the task", () => {
    assert.equal(notificationTaskPath({ taskId: "task-9", parentTaskId: null }), "/tasks/task-9");
    assert.equal(notificationTaskPath({ taskId: "task-9" }), "/tasks/task-9");
  });

  it("opens nothing for a notification that names no task", () => {
    assert.equal(notificationTaskPath({ taskId: null, parentTaskId: "parent-1" }), null);
  });
});
