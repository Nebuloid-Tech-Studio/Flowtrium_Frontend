/** Wording for the assignment and revision history. Pure, so it is testable. */

export function versionLabel(versionNumber: number): string {
  // A draft its author never submitted, after someone else's work took its place, has no version number.
  return versionNumber >= 1 ? `v${versionNumber}` : "Unsubmitted draft";
}

const DECISIONS: Record<string, string> = {
  APPROVED: "Approved",
  REJECTED: "Rejected",
  CHANGES_REQUESTED: "Changes requested",
};

const STAGES: Record<string, string> = {
  TASK: "",
  SUBTASK: " on the subtask",
  PARENT: " on the parent task",
};

/** "Approved on the subtask by Asha" */
export function decisionText(d: { stage: string; decision: string; by: { name: string } | null }): string {
  const who = d.by ? ` by ${d.by.name}` : "";
  return `${DECISIONS[d.decision] ?? d.decision}${STAGES[d.stage] ?? ""}${who}`;
}

export function assignmentText(a: { from: { name: string } | null; to: { name: string } | null }): string {
  if (a.from && a.to) return `Reassigned from ${a.from.name} to ${a.to.name}`;
  if (a.to) return `Assigned to ${a.to.name}`;
  return a.from ? `Taken from ${a.from.name}` : "Unassigned";
}

export function reviewText(r: { kind: string; by: { name: string } | null }): string {
  const who = r.by ? ` by ${r.by.name}` : "";
  if (r.kind === "SUBMITTED_FOR_REVIEW") return `Submitted for review${who}`;
  if (r.kind === "APPROVED") return `Approved${who}`;
  return `Sent back for changes${who}`;
}
