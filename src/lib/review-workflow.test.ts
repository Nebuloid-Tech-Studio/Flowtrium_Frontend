import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildWorkflowProgress, reviewHistory } from "./review-workflow";
import type { ReviewTimelineStep } from "@/types/task";

// The bar always shows the same five stages, plus any extra approval stage, in order.
const status = (name: string, isCompleted = false) => ({ id: name, name, color: "#000", isCompleted });
const assignee = { id: 7, name: "Asha" };

function step(title: string, state: ReviewTimelineStep["state"], completedAt: string | null): ReviewTimelineStep {
  return { title, state, completedAt, user: null };
}

function states(progress: ReturnType<typeof buildWorkflowProgress>) {
  return progress.stages.map((s) => `${s.label}:${s.state}`);
}

describe("workflow stages", () => {
  it("shows every applicable stage, including the upcoming ones, for a task that is only assigned", () => {
    const progress = buildWorkflowProgress({
      status: status("Assigned"),
      assignee,
      steps: [step("Task Created", "done", "2026-11-01T09:00:00Z"), step("Task Assigned", "done", "2026-11-02T09:00:00Z")],
    });
    assert.deepEqual(states(progress), [
      "Task Created:done",
      "Task Assigned:active",
      "Work in Progress:upcoming",
      "Under Review:upcoming",
      "Completed:upcoming",
    ]);
    assert.equal(progress.percent, 20);
    assert.equal(progress.summary, "Assigned, not started");
  });

  it("makes Work in Progress the active stage when work has started", () => {
    const progress = buildWorkflowProgress({ status: status("In Progress"), assignee });
    assert.equal(progress.stages[2].state, "active");
    assert.equal(progress.stages[1].state, "done");
    assert.equal(progress.percent, 40);
    assert.equal(progress.summary, "Work in progress");
  });

  it("makes Under Review the active stage while the task waits for review", () => {
    const progress = buildWorkflowProgress({ status: status("Under Review"), assignee });
    assert.equal(progress.activeIndex, 3);
    assert.equal(progress.stages[3].state, "active");
    assert.equal(progress.percent, 80);
    assert.equal(progress.summary, "Waiting for review");
  });

  it("marks every stage done once the task is completed", () => {
    const progress = buildWorkflowProgress({
      status: status("Completed", true),
      assignee,
      steps: [step("Completed", "done", "2026-11-20T10:00:00Z")],
    });
    assert.equal(progress.activeIndex, -1);
    assert.ok(progress.stages.every((s) => s.state === "done"));
    assert.equal(progress.stages[4].completedAt, "2026-11-20T10:00:00Z");
    assert.equal(progress.percent, 100);
  });

  it("keeps the existing event timestamps on their stages", () => {
    const progress = buildWorkflowProgress({
      status: status("Under Review"),
      assignee,
      steps: [
        step("Task Created", "done", "2026-11-01T09:00:00Z"),
        step("Task Assigned", "done", "2026-11-02T09:00:00Z"),
        step("Review", "current", "2026-11-05T09:00:00Z"),
      ],
    });
    assert.equal(progress.stages[0].completedAt, "2026-11-01T09:00:00Z");
    assert.equal(progress.stages[1].completedAt, "2026-11-02T09:00:00Z");
    assert.equal(progress.stages[3].completedAt, "2026-11-05T09:00:00Z");
  });

  it("does not invent a progress percentage: it matches the progress card's calculation", () => {
    assert.equal(buildWorkflowProgress({ status: status("Under Review"), assignee }).percent, 80);
    assert.equal(buildWorkflowProgress({ status: null, assignee: null }).percent, 0);
    assert.equal(buildWorkflowProgress({ status: status("Assigned"), assignee }).percent, 20);
    assert.equal(buildWorkflowProgress({ status: status("In Progress"), assignee }).percent, 40);
    assert.equal(buildWorkflowProgress({ status: status("Completed", true), assignee }).percent, 100);
  });
});

describe("active stage from the task's status", () => {
  it("is not overridden by a design or review step that was sent back", () => {
    // The task is in progress again after a rejection; the old sent_back review step must not flip the bar to rejected.
    const progress = buildWorkflowProgress({
      status: status("In Progress"),
      assignee,
      steps: [step("Review", "sent_back", "2026-11-06T09:00:00Z")],
    });
    assert.equal(progress.stages[2].state, "active");
    assert.ok(progress.stages.every((s) => s.state !== "revision"));
    assert.equal(progress.sentBackAt, null);
  });
});

describe("revision required", () => {
  it("shows an amber Revision Required stage in place of Work in Progress", () => {
    const progress = buildWorkflowProgress({
      status: status("Revision Required"),
      assignee,
      steps: [step("Task Assigned", "current", "2026-11-08T09:00:00Z")],
    });
    assert.equal(progress.stages[2].label, "Revision Required");
    assert.equal(progress.stages[2].state, "revision");
    assert.equal(progress.percent, 40);
    assert.equal(progress.summary, "Revision required: rework and resubmit for review");
  });
});

// The history the server sends after a rejection: the review step keeps its submission time, and the return is a
// "Task Assigned" step that is still current. The task's status is "Assigned".
const rejectedRound = [
  step("Task Created", "done", "2026-11-01T09:00:00Z"),
  step("Task Assigned", "done", "2026-11-02T09:00:00Z"),
  step("Review", "sent_back", "2026-11-05T09:00:00Z"),
  step("Task Assigned", "current", "2026-11-06T09:00:00Z"),
];

describe("a task the review returned", () => {
  it("shows Revision Required, not a plain Task Assigned, dated when it was returned", () => {
    const progress = buildWorkflowProgress({ status: status("Assigned"), assignee, steps: rejectedRound });
    assert.equal(progress.stages[1].state, "done");
    assert.equal(progress.stages[2].label, "Revision Required");
    assert.equal(progress.stages[2].state, "revision");
    assert.equal(progress.sentBackAt, "2026-11-06T09:00:00Z");
    assert.equal(progress.percent, 40);
    assert.equal(progress.summary, "Revision required: rework and resubmit for review");
  });

  it("keeps the original assignment date on the Task Assigned stage", () => {
    const progress = buildWorkflowProgress({ status: status("Assigned"), assignee, steps: rejectedRound });
    assert.equal(progress.stages[1].completedAt, "2026-11-02T09:00:00Z");
  });

  it("leaves the revision state once the work is resubmitted", () => {
    const progress = buildWorkflowProgress({
      status: status("Under Review"),
      assignee,
      steps: [
        ...rejectedRound.slice(0, 3),
        step("Task Assigned", "done", "2026-11-06T09:00:00Z"),
        step("Review", "current", "2026-11-09T09:00:00Z"),
      ],
    });
    assert.equal(progress.stages[3].state, "active");
    assert.equal(progress.stages[3].completedAt, "2026-11-09T09:00:00Z");
    assert.ok(progress.stages.every((s) => s.state !== "revision"));
  });

  it("keeps every review round in the history", () => {
    assert.deepEqual(
      reviewHistory(rejectedRound).map((e) => [e.label, e.at]),
      [
        ["Task Created", "2026-11-01T09:00:00Z"],
        ["Task Assigned", "2026-11-02T09:00:00Z"],
        ["Submitted for review", "2026-11-05T09:00:00Z"],
        ["Returned for revision", "2026-11-06T09:00:00Z"],
      ],
    );
  });
});

describe("multiple approval stages", () => {
  const stages = [
    { key: "manager", label: "Manager approval" },
    { key: "owner", label: "Owner approval" },
  ];

  it("shows every approval stage in order and marks the earlier one done when waiting at the second", () => {
    const progress = buildWorkflowProgress({
      status: status("Under Review"),
      assignee,
      reviewStages: stages,
      currentReviewStage: "owner",
    });
    assert.deepEqual(states(progress), [
      "Task Created:done",
      "Task Assigned:done",
      "Work in Progress:done",
      "Manager approval:done",
      "Owner approval:active",
      "Completed:upcoming",
    ]);
    assert.equal(progress.summary, "Waiting for Owner approval");
  });

  it("falls back to the first approval stage when the current one is unknown", () => {
    const progress = buildWorkflowProgress({
      status: status("Under Review"),
      assignee,
      reviewStages: stages,
      currentReviewStage: null,
    });
    assert.equal(progress.stages[3].state, "active");
    assert.equal(progress.stages[4].state, "upcoming");
  });
});
