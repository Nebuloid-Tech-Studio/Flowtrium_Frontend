/** Wording for the assignment and revision history. Pure, so it is testable. */
import type { HistoryDesign, HistoryRevision, HistoryVersion } from "@/types/work-history";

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

export type VersionStatus = "APPROVED" | "REJECTED" | "CHANGES_REQUESTED" | "PENDING";

/**
 * One version's status at a glance, from the decisions actually recorded on it: a rejection or a request for changes
 * at any applicable stage outweighs an approval elsewhere, matching how the design itself reads a mixed record.
 * Nothing decided yet (just submitted) is pending. Nothing here is inferred beyond the decisions given.
 */
export function versionStatus(decisions: Array<{ decision: string }>): VersionStatus {
  if (decisions.some((d) => d.decision === "REJECTED")) return "REJECTED";
  if (decisions.some((d) => d.decision === "CHANGES_REQUESTED")) return "CHANGES_REQUESTED";
  if (decisions.some((d) => d.decision === "APPROVED")) return "APPROVED";
  return "PENDING";
}

/** "kept with Asha" or "handed from Asha to Ben". Empty when there is no current assignee to name (should not happen). */
export function revisionAssigneeText(r: {
  assignee: { name: string } | null;
  previousAssignee: { name: string } | null;
}): string {
  if (!r.assignee) return "";
  if (!r.previousAssignee) return `kept with ${r.assignee.name}`;
  return `handed from ${r.previousAssignee.name} to ${r.assignee.name}`;
}

export type DesignTimelineEntry =
  | { type: "version"; version: HistoryVersion }
  | { type: "revision"; revision: HistoryRevision };

/**
 * One design's versions and the revisions requested between them, latest version first. A revision sits between the
 * version it answers and the correction that followed it; one still unanswered sits above the version it answers,
 * the most recent event there is. Built only from the stored versions and revision requests: nothing is invented for
 * a revision whose answered version is not among them.
 */
export function designTimeline(design: { versions: HistoryVersion[]; revisions: HistoryRevision[] }): DesignTimelineEntry[] {
  const versions = [...design.versions].sort((a, b) => b.versionNumber - a.versionNumber);
  const byAnsweredVersion = new Map<number, HistoryRevision[]>();
  for (const r of design.revisions) {
    if (r.versionNumber === null) continue;
    const list = byAnsweredVersion.get(r.versionNumber) ?? [];
    list.push(r);
    byAnsweredVersion.set(r.versionNumber, list);
  }
  const entries: DesignTimelineEntry[] = [];
  const latest = versions[0];
  if (latest) for (const r of byAnsweredVersion.get(latest.versionNumber) ?? []) entries.push({ type: "revision", revision: r });
  versions.forEach((version, i) => {
    entries.push({ type: "version", version });
    const next = versions[i + 1];
    if (next) for (const r of byAnsweredVersion.get(next.versionNumber) ?? []) entries.push({ type: "revision", revision: r });
  });
  return entries;
}

/** The latest version, with any revision still open on it, shown now; everything earlier is the collapsible rest. */
export function splitTimeline(entries: DesignTimelineEntry[]): {
  head: DesignTimelineEntry[];
  rest: DesignTimelineEntry[];
} {
  const firstVersion = entries.findIndex((e) => e.type === "version");
  const headEnd = firstVersion === -1 ? entries.length : firstVersion + 1;
  return { head: entries.slice(0, headEnd), rest: entries.slice(headEnd) };
}

/** How many versions and revision rounds a design carries, for a compact summary line. */
export function designCounts(design: Pick<HistoryDesign, "versions" | "revisions">): { versions: number; revisions: number } {
  return { versions: design.versions.length, revisions: design.revisions.length };
}
