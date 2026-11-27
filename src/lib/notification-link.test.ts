import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { notificationPath, notificationTaskPath } from "./notification-link";

// Regression: a subtask notification opened the task route with the subtask's id, which is not a task page for the
// recipient. It must open the subtask itself, under its parent.
describe("where a notification opens", () => {
  it("opens the project for a notification about a project", () => {
    assert.equal(notificationPath({ taskId: null, projectId: "p-1" }), "/projects/p-1");
  });

  it("prefers the subtask or task over its project", () => {
    assert.equal(
      notificationPath({ taskId: "sub-1", parentTaskId: "parent-1", projectId: "p-1" }),
      "/tasks/parent-1/subtasks/sub-1",
    );
    assert.equal(notificationPath({ taskId: "t-1", projectId: "p-1" }), "/tasks/t-1");
  });

  // Regression: the review page was chosen from the role, which sent Managers without approval permission there.
  it("opens a design's review page only when the server names the design, and otherwise the task", () => {
    const item = { taskId: "t-1", projectId: "p-1" };
    assert.equal(notificationPath({ ...item, deliverableId: "d-1" }), "/approvals/t-1/d-1");
    assert.equal(notificationPath({ ...item, deliverableId: null }), "/tasks/t-1");
  });

  it("opens nothing for what was deleted or can no longer be opened", () => {
    assert.equal(notificationPath({ taskId: "t-1", deliverableId: "d-1", available: false }), null);
    assert.equal(notificationPath({ taskId: null, projectId: null }), null);
  });
});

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
