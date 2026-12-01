import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  anyProjectWaiting,
  approvalBadge,
  approvalHref,
  parentWaitingLabel,
  projectApprovalsHref,
  projectReviewCount,
  projectWaitingLabel,
  reviewHref,
  rowApprovalMark,
  sidebarApprovalCount,
  tabFromSearch,
  timingLabel,
  timingWord,
} from "./approval-indicators";

describe("the sidebar number", () => {
  it("is hidden at zero and while nothing is known", () => {
    assert.equal(sidebarApprovalCount(0), undefined);
    assert.equal(sidebarApprovalCount(undefined), undefined);
    assert.equal(sidebarApprovalCount(null), undefined);
  });

  it("shows the combined count once there is work", () => {
    assert.equal(sidebarApprovalCount(1), 1);
    assert.equal(sidebarApprovalCount(7), 7);
  });
});

describe("project indicators", () => {
  const byProject = { p1: 3, p2: 0 };

  it("reads a project's count from the shared answer, and treats anything else as zero", () => {
    assert.equal(projectReviewCount(byProject, "p1"), 3);
    assert.equal(projectReviewCount(byProject, "p2"), 0);
    assert.equal(projectReviewCount(byProject, "unknown"), 0);
    assert.equal(projectReviewCount(undefined, "p1"), 0);
  });

  it("puts a red dot on Projects only while some project has work waiting", () => {
    assert.equal(anyProjectWaiting(byProject), true);
    assert.equal(anyProjectWaiting({ p2: 0 }), false);
    assert.equal(anyProjectWaiting(null), false);
  });

  it("links a project to its own approval queue", () => {
    assert.equal(projectApprovalsHref("p1"), "/projects/p1?tab=approvals");
    assert.equal(projectWaitingLabel(1), "1 to review");
    assert.equal(projectWaitingLabel(4), "4 to review");
  });

  it("opens the Approvals tab from the address, and only a real tab", () => {
    const tabs = ["overview", "tasks", "approvals"];
    assert.equal(tabFromSearch("?tab=approvals", tabs), "approvals");
    assert.equal(tabFromSearch("?tab=nonsense", tabs), null);
    assert.equal(tabFromSearch("", tabs), null);
  });
});

describe("task and subtask indicators", () => {
  it("sends a subtask's Review to its own page under the parent", () => {
    assert.equal(reviewHref({ taskId: "s1", parentTaskId: "t1" }), "/tasks/t1/subtasks/s1");
  });

  it("sends a top-level task's Review to the task's page", () => {
    assert.equal(reviewHref({ id: "t1", parentTaskId: null }), "/tasks/t1");
    assert.equal(reviewHref({ taskId: "t1" }), "/tasks/t1");
  });

  it("names the deadline's state, and nothing for a later or missing deadline", () => {
    assert.equal(timingLabel("OVERDUE"), " · Overdue");
    assert.equal(timingLabel("DUE_TODAY"), " · Due today");
    assert.equal(timingLabel("LATER"), "");
    assert.equal(timingLabel("NONE"), "");
    assert.equal(timingLabel(null), "");
  });

  it("counts a parent's waiting subtasks, and draws no label at zero", () => {
    assert.equal(parentWaitingLabel(0), null);
    assert.equal(parentWaitingLabel(undefined), null);
    assert.equal(parentWaitingLabel(1), "1 subtask awaiting review");
    assert.equal(parentWaitingLabel(3), "3 subtasks awaiting review");
  });
});

describe("dashboard approval items", () => {
  it("opens a top-level task review on the task page", () => {
    assert.equal(approvalHref({ kind: "TASK", taskId: "t1", parentTaskId: null }), "/tasks/t1");
  });

  it("opens a subtask review under its parent, never on a guessed route", () => {
    assert.equal(
      approvalHref({ kind: "TASK", taskId: "s1", parentTaskId: "p1" }),
      "/tasks/p1/subtasks/s1",
    );
  });

  it("opens a design approval on its own review page", () => {
    assert.equal(
      approvalHref({ kind: "DESIGN", taskId: "t1", parentTaskId: null, deliverableId: "d1" }),
      "/approvals/t1/d1",
    );
  });

  it("says Overdue or Due today, and nothing for a later or undated deadline", () => {
    assert.equal(timingWord("OVERDUE"), "Overdue");
    assert.equal(timingWord("DUE_TODAY"), "Due today");
    assert.equal(timingWord("LATER"), null);
    assert.equal(timingWord("NONE"), null);
    assert.equal(timingWord(null), null);
  });
});

describe("row approval marks: permission never shows as obligation", () => {
  it("shows no mark for a row the server does not mark (Assigned, In Progress, or an unauthorized viewer)", () => {
    assert.equal(rowApprovalMark({ id: "t1", canDecideReview: false }), null);
    assert.equal(rowApprovalMark({ id: "t1" }), null);
  });

  it("marks a decidable task review with its timing and opens the task", () => {
    assert.deepEqual(rowApprovalMark({ id: "t1", canDecideReview: true, reviewTiming: "OVERDUE" }), {
      kind: "TASK",
      label: "Approval required · Overdue",
      href: "/tasks/t1",
    });
  });

  it("opens a decidable subtask review under its parent", () => {
    assert.equal(
      rowApprovalMark({ id: "s1", parentTaskId: "p1", canDecideReview: true })?.href,
      "/tasks/p1/subtasks/s1",
    );
  });

  it("shows a design approval on its own design page, not as a task review", () => {
    assert.deepEqual(
      rowApprovalMark({ id: "t1", canDecideReview: false, designApproval: { count: 1, deliverableId: "d1" } }),
      { kind: "DESIGN", label: "Design approval required", href: "/approvals/t1/d1" },
    );
  });

  it("prefers the task review when both are decidable, and counts several design approvals", () => {
    assert.equal(
      rowApprovalMark({ id: "t1", canDecideReview: true, designApproval: { count: 2, deliverableId: "d1" } })?.kind,
      "TASK",
    );
    assert.equal(
      rowApprovalMark({ id: "t1", designApproval: { count: 2, deliverableId: "d1" } })?.label,
      "2 design approvals required",
    );
  });
});

describe("sidebar approval count state", () => {
  it("shows loading until the count is known, never a number", () => {
    assert.deepEqual(approvalBadge({ isPending: true, isError: false, total: undefined }), { kind: "loading" });
    assert.deepEqual(approvalBadge({ isPending: false, isError: false, total: undefined }), { kind: "loading" });
  });

  it("shows a successful zero as zero, not as an error", () => {
    assert.deepEqual(approvalBadge({ isPending: false, isError: false, total: 0 }), { kind: "zero" });
  });

  it("shows a successful count", () => {
    assert.deepEqual(approvalBadge({ isPending: false, isError: false, total: 3 }), { kind: "count", count: 3 });
  });

  it("shows an error for a failed request, and never a count or a zero for it", () => {
    assert.deepEqual(approvalBadge({ isPending: false, isError: true, total: undefined }), { kind: "error" });
    // A failed refresh after a good answer must not keep showing that answer as if it were current.
    assert.deepEqual(approvalBadge({ isPending: false, isError: true, total: 4 }), { kind: "error" });
    assert.deepEqual(approvalBadge({ isPending: true, isError: true, total: undefined }), { kind: "error" });
  });
});
