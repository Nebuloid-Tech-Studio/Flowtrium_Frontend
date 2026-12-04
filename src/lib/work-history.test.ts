import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  assignmentText,
  decisionText,
  designCounts,
  designTimeline,
  reviewText,
  revisionAssigneeText,
  splitTimeline,
  versionLabel,
  versionStatus,
} from "./work-history";
import type { HistoryRevision, HistoryVersion } from "@/types/work-history";

function version(versionNumber: number, decisions: Array<{ decision: string }> = []): HistoryVersion {
  return {
    versionId: `v${versionNumber}`,
    deliverableId: "d",
    taskId: "t",
    versionNumber,
    originalName: `file-${versionNumber}.png`,
    madeBy: null,
    submittedBy: null,
    submittedAt: null,
    decisions: decisions as HistoryVersion["decisions"],
  };
}

function revision(round: number, versionNumber: number | null, extra: Partial<HistoryRevision> = {}): HistoryRevision {
  return {
    round,
    versionNumber,
    requestedBy: null,
    at: "2026-01-01T00:00:00.000Z",
    assignee: null,
    previousAssignee: null,
    feedback: null,
    instructions: null,
    ...extra,
  };
}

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

describe("a version's status at a glance", () => {
  it("is pending until something is decided", () => {
    assert.equal(versionStatus([]), "PENDING");
  });

  it("a rejection anywhere outweighs an approval elsewhere", () => {
    assert.equal(versionStatus([{ decision: "APPROVED" }, { decision: "REJECTED" }]), "REJECTED");
  });

  it("changes requested outweighs an approval, but not a rejection", () => {
    assert.equal(versionStatus([{ decision: "APPROVED" }, { decision: "CHANGES_REQUESTED" }]), "CHANGES_REQUESTED");
    assert.equal(versionStatus([{ decision: "REJECTED" }, { decision: "CHANGES_REQUESTED" }]), "REJECTED");
  });

  it("stands approved only once every decision given is an approval", () => {
    assert.equal(versionStatus([{ decision: "APPROVED" }, { decision: "APPROVED" }]), "APPROVED");
  });
});

describe("who a revision changed hands to", () => {
  it("names who it was kept with, when nothing changed hands", () => {
    assert.equal(revisionAssigneeText({ assignee: { name: "Vidushi" }, previousAssignee: null }), "kept with Vidushi");
  });

  it("names both ends of a reassignment", () => {
    assert.equal(
      revisionAssigneeText({ assignee: { name: "Colleague" }, previousAssignee: { name: "Vidushi" } }),
      "handed from Vidushi to Colleague",
    );
  });
});

describe("a design's timeline", () => {
  it("lists versions latest first, with no revisions to place", () => {
    const entries = designTimeline({ versions: [version(1), version(2)], revisions: [] });
    assert.deepEqual(
      entries.map((e) => (e.type === "version" ? ["version", e.version.versionNumber] : ["revision", e.revision.round])),
      [["version", 2], ["version", 1]],
    );
  });

  it("places an answered revision between the version it answers and the correction that followed", () => {
    const entries = designTimeline({ versions: [version(1), version(2)], revisions: [revision(1, 1)] });
    assert.deepEqual(
      entries.map((e) => (e.type === "version" ? ["version", e.version.versionNumber] : ["revision", e.revision.round])),
      [["version", 2], ["revision", 1], ["version", 1]],
    );
  });

  it("places a still-open revision above the version it answers: the most recent event there is", () => {
    const entries = designTimeline({ versions: [version(1)], revisions: [revision(1, 1)] });
    assert.deepEqual(
      entries.map((e) => (e.type === "version" ? ["version", e.version.versionNumber] : ["revision", e.revision.round])),
      [["revision", 1], ["version", 1]],
    );
  });

  it("does not invent a place for a revision whose answered version is not among those given", () => {
    const entries = designTimeline({ versions: [version(2)], revisions: [revision(1, 1)] });
    assert.deepEqual(entries.map((e) => e.type), ["version"]);
  });

  it("counts the versions and the revision rounds a design carries", () => {
    assert.deepEqual(designCounts({ versions: [version(1), version(2)], revisions: [revision(1, 1)] }), { versions: 2, revisions: 1 });
  });
});

describe("splitting a design's timeline for display", () => {
  it("shows the latest version now, and collapses everything earlier", () => {
    const entries = designTimeline({ versions: [version(1), version(2), version(3)], revisions: [revision(1, 1), revision(2, 2)] });
    const { head, rest } = splitTimeline(entries);
    assert.deepEqual(head.map((e) => e.type === "version" && e.version.versionNumber), [3]);
    assert.equal(rest.length, entries.length - 1);
  });

  it("keeps a still-open revision above the latest version in the visible head", () => {
    const entries = designTimeline({ versions: [version(1)], revisions: [revision(1, 1)] });
    const { head, rest } = splitTimeline(entries);
    assert.deepEqual(head.map((e) => e.type), ["revision", "version"]);
    assert.deepEqual(rest, []);
  });
});
