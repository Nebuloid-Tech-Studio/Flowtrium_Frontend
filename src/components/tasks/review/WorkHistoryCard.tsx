"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronDown, Download, RotateCcw, UserRoundPen } from "lucide-react";
import { useState } from "react";
import AssignWorkDialog from "@/components/tasks/review/AssignWorkDialog";
import TaskReviewError from "@/components/tasks/review/TaskReviewError";
import TaskReviewSkeleton from "@/components/tasks/review/TaskReviewSkeleton";
import Card from "@/components/ui/Card";
import { refreshReview } from "@/hooks/use-task-review";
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
  type DesignTimelineEntry,
  type VersionStatus,
} from "@/lib/work-history";
import { downloadVersionFile, getWorkHistory, reassignWork, requestRevision } from "@/services/work-history.service";
import type { HistoryDesign, HistoryRevision, HistoryVersion, WorkHistory } from "@/types/work-history";

const BUTTON =
  "inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#D8DCE8] bg-white px-3 text-[12px] font-medium text-[#374151] transition-colors hover:bg-gray-50";

// The same semantic colors Design Previews uses for a version's status, so the two pages agree at a glance.
const VERSION_STATUS: Record<VersionStatus, { label: string; color: string; bg: string }> = {
  PENDING: { label: "Pending Review", color: "#F59E0B", bg: "#F59E0B1A" },
  CHANGES_REQUESTED: { label: "Changes Requested", color: "#F97316", bg: "#F973161A" },
  APPROVED: { label: "Approved", color: "#22C55E", bg: "#22C55E1A" },
  REJECTED: { label: "Rejected", color: "#EF4444", bg: "#EF44441A" },
};

function when(value: string | null): string {
  if (!value) return "";
  return new Date(value).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function plural(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

/**
 * Who has the work, who contributed to it, and its assignments, submissions, decisions and revisions. The same card on
 * tasks and subtasks. The server decides what is listed and which actions show.
 */
export default function WorkHistoryCard({
  taskId,
  parentTaskId = null,
}: {
  taskId: string;
  parentTaskId?: string | null;
}) {
  const queryClient = useQueryClient();
  const { data, error } = useQuery({
    queryKey: ["work-history", taskId],
    queryFn: () => getWorkHistory(taskId),
    staleTime: 0,
    retry: 1,
  });
  const [dialog, setDialog] = useState<"revision" | "reassign" | null>(null);
  if (!data) {
    return error ? (
      <Card className="p-5">
        <p className="text-xs text-[#9CA3AF]">The assignment and revision history could not be loaded.</p>
      </Card>
    ) : null;
  }

  return (
    <Card className="p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-[#080D69]">Assignment &amp; Revision History</h3>
        <div className="flex flex-wrap gap-2">
          {data.canRequestRevision && (
            <button type="button" className={BUTTON} onClick={() => setDialog("revision")}>
              <RotateCcw className="h-3.5 w-3.5" />
              Request Revision
            </button>
          )}
          {data.canReassign && (
            <button type="button" className={BUTTON} onClick={() => setDialog("reassign")}>
              <UserRoundPen className="h-3.5 w-3.5" />
              {data.currentAssignee ? "Reassign" : "Assign"}
            </button>
          )}
        </div>
      </div>
      <HistorySummary history={data} />
      <HistoryLists history={data} />
      {dialog && (
        <AssignWorkDialog
          mode={dialog}
          title={dialog === "revision" ? "Request a revision" : "Reassign this work"}
          workTaskId={taskId}
          onClose={() => setDialog(null)}
          onConfirm={async ({ assigneeId, instructions }) => {
            if (dialog === "revision") await requestRevision(taskId, { assigneeId, instructions });
            else if (assigneeId !== null) await reassignWork(taskId, parentTaskId, assigneeId);
            refreshReview(queryClient, taskId);
          }}
        />
      )}
    </Card>
  );
}

/**
 * Shown when the work may not be opened. Someone it was taken from still reads their own contributions to it; anyone else
 * gets the usual answer.
 */
export function ContributionsOrError({
  taskId,
  error,
}: {
  taskId: string;
  error: { status?: number; message?: string } | null;
}) {
  const refused = error?.status === 403 || error?.message === "Forbidden";
  const { data, isLoading } = useQuery({
    queryKey: ["work-history", taskId],
    queryFn: () => getWorkHistory(taskId),
    enabled: refused,
    retry: false,
  });
  if (refused && isLoading) return <TaskReviewSkeleton />;
  if (!refused || !data) return <TaskReviewError error={error} />;
  return (
    <Card className="p-6">
      <h2 className="text-lg font-semibold text-[#080D69]">{data.title}</h2>
      <p className="mb-4 mt-1 text-[13px] text-[#5F6799]">
        {data.ownContributionsOnly
          ? "This work was reassigned. Your own contributions stay here to read; they can't be changed."
          : "You can follow this work's history, but not open it."}
      </p>
      <HistorySummary history={data} />
      <HistoryLists history={data} />
    </Card>
  );
}

/** Compact: who has it now, who started it, who last touched it, and how much of a history it has. */
function HistorySummary({ history }: { history: WorkHistory }) {
  const totalVersions = history.designs.reduce((sum, d) => sum + d.versions.length, 0);
  const totalRevisions = history.designs.reduce((sum, d) => sum + d.revisions.length, 0) + history.revisions.length;
  return (
    <div className="mb-4">
      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Fact label="Current Assignee" value={history.currentAssignee?.name ?? "Unassigned"} />
        <Fact label="Original Contributor" value={history.originalContributor?.name ?? "Nothing submitted yet"} />
        <Fact label="Latest Contributor" value={history.latestContributor?.name ?? "Nothing submitted yet"} />
      </dl>
      {(totalVersions > 0 || totalRevisions > 0 || history.assignments.length > 0) && (
        <p className="mt-2 text-[11px] text-[#9CA3AF]">
          {[
            history.designs.length > 0 ? plural(history.designs.length, "design") : null,
            totalVersions > 0 ? plural(totalVersions, "version") : null,
            totalRevisions > 0 ? plural(totalRevisions, "revision round") : null,
            history.assignments.length > 0 ? plural(history.assignments.length, "reassignment") : null,
          ]
            .filter((text): text is string => text !== null)
            .join(" · ")}
        </p>
      )}
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-[#F6F7FB] px-3 py-2">
      <dt className="text-[11px] text-[#6B7280]">{label}</dt>
      <dd className="truncate text-[13px] font-medium text-[#111827]">{value}</dd>
    </div>
  );
}

function VersionStatusChip({ status }: { status: VersionStatus }) {
  const c = VERSION_STATUS[status];
  return (
    <span
      className="inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[10px] font-medium"
      style={{ backgroundColor: c.bg, color: c.color }}
    >
      {c.label}
    </span>
  );
}

function download(version: HistoryVersion, onError: (message: string) => void) {
  downloadVersionFile(version).catch((err: unknown) =>
    onError(err instanceof Error ? err.message : "This file could not be downloaded."),
  );
}

/** One submitted version: its status at a glance, who made and submitted it, and every reviewer's own decision. */
function VersionCard({ version, onError }: { version: HistoryVersion; onError: (message: string) => void }) {
  const status = versionStatus(version.decisions);
  return (
    <li className="rounded-lg border border-[#E5E7EB] bg-white p-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[12px] font-medium text-[#111827]">
            {versionLabel(version.versionNumber)}
            {version.madeBy ? <span className="font-normal text-[#6B7280]"> · {version.madeBy.name}</span> : ""}
          </p>
          <p className="text-[11px] text-[#6B7280]">
            {version.submittedBy && version.submittedBy.name !== version.madeBy?.name
              ? `Submitted by ${version.submittedBy.name} · `
              : ""}
            {when(version.submittedAt)}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <VersionStatusChip status={status} />
          <button
            type="button"
            aria-label={`Download ${versionLabel(version.versionNumber)}`}
            className="rounded-md p-1 text-[#5F6799] hover:bg-gray-50 hover:text-[#3B45C9]"
            onClick={() => download(version, onError)}
          >
            <Download className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
      {version.decisions.length > 0 && (
        <ul className="mt-2 space-y-1.5 border-t border-[#F3F4F6] pt-2">
          {version.decisions.map((d) => (
            <li key={`${d.stage}-${d.at}`} className="text-[11px] text-[#4B5563]">
              <span className="font-medium text-[#374151]">{decisionText(d)}</span> · {when(d.at)}
              {d.comment && <p className="mt-0.5 whitespace-pre-wrap break-words text-[#6B7280]">{d.comment}</p>}
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

/** One revision request, between the version it answers and the correction it produced. */
function RevisionMarker({ revision }: { revision: HistoryRevision }) {
  return (
    <li className="border-l-2 border-[#F59E0B] py-1 pl-3">
      <p className="text-[12px] font-medium text-[#B45309]">
        Revision {revision.round} requested{revision.requestedBy ? ` by ${revision.requestedBy.name}` : ""}
      </p>
      <p className="text-[11px] text-[#6B7280]">
        {when(revision.at)}
        {revision.assignee ? ` · ${revisionAssigneeText(revision)}` : ""}
      </p>
      {(revision.feedback || revision.instructions) && (
        <p className="mt-0.5 whitespace-pre-wrap break-words text-[11px] text-[#4B5563]">
          {revision.feedback ?? revision.instructions}
        </p>
      )}
    </li>
  );
}

function TimelineEntries({ entries, onError }: { entries: DesignTimelineEntry[]; onError: (message: string) => void }) {
  return (
    <ul className="space-y-2">
      {entries.map((e) =>
        e.type === "version" ? (
          <VersionCard key={e.version.versionId} version={e.version} onError={onError} />
        ) : (
          <RevisionMarker key={`revision-${e.revision.round}-${e.revision.at}`} revision={e.revision} />
        ),
      )}
    </ul>
  );
}

/** One design's lineage: its latest version (and any revision still open on it) shown now, the rest collapsible. */
function DesignSection({ design, onError }: { design: HistoryDesign; onError: (message: string) => void }) {
  const timeline = designTimeline(design);
  const { head, rest } = splitTimeline(timeline);
  const earlierVersions = rest.filter((e) => e.type === "version").length;
  const counts = designCounts(design);

  return (
    <section className="rounded-lg border border-[#E5E7EB] bg-[#FAFBFC] p-3" aria-label={design.name}>
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-1">
        <h4 className="text-[12px] font-semibold text-[#111827]">{design.name}</h4>
        <span className="text-[10px] text-[#9CA3AF]">
          {plural(counts.versions, "version")}
          {counts.revisions > 0 ? ` · ${plural(counts.revisions, "revision")}` : ""}
        </span>
      </div>
      <TimelineEntries entries={head} onError={onError} />
      {rest.length > 0 && (
        <details className="group mt-2">
          <summary className="flex cursor-pointer list-none items-center gap-1 text-[11px] font-medium text-[#5F6799] hover:text-[#3B45C9]">
            <ChevronDown className="h-3 w-3 transition-transform group-open:rotate-180" />
            {earlierVersions > 0 ? `Show ${plural(earlierVersions, "earlier version")}` : "Show earlier history"}
          </summary>
          <div className="mt-2 border-t border-[#E5E7EB] pt-2">
            <TimelineEntries entries={rest} onError={onError} />
          </div>
        </details>
      )}
    </section>
  );
}

function HistoryLists({ history }: { history: WorkHistory }) {
  const [error, setError] = useState<string | null>(null);
  const reviewed = history.designs.length > 0 || history.reviews.length > 0;
  return (
    <div className="space-y-4">
      {error && <p className="text-[12px] font-medium text-[#DC2626]">{error}</p>}
      <details open={reviewed}>
        <summary className="cursor-pointer text-[13px] font-semibold text-[#374151]">
          Submission and Review History
        </summary>
        <div className="mt-2 space-y-3">
          {!reviewed && <p className="text-xs text-[#9CA3AF]">Nothing submitted yet.</p>}
          {history.designs.map((design) => (
            <DesignSection key={design.canonicalDeliverableId} design={design} onError={setError} />
          ))}
          {history.reviews.length > 0 && (
            <section aria-label="Review of the whole work" className="rounded-lg border border-[#E5E7EB] p-3">
              <h4 className="mb-2 text-[12px] font-semibold text-[#111827]">Review of the whole work</h4>
              <ul className="space-y-2">
                {history.reviews.map((r) => (
                  <li key={`${r.kind}-${r.at}`} className="border-l-2 border-[#E5E7EB] pl-3 text-[12px] text-[#374151]">
                    {reviewText(r)}
                    <p className="text-[11px] text-[#6B7280]">{when(r.at)}</p>
                    {r.comment && (
                      <p className="whitespace-pre-wrap break-words text-[11px] text-[#4B5563]">{r.comment}</p>
                    )}
                  </li>
                ))}
                {history.revisions.map((r) => (
                  <RevisionMarker key={`task-revision-${r.round}-${r.at}`} revision={r} />
                ))}
              </ul>
            </section>
          )}
        </div>
      </details>
      <details>
        <summary className="cursor-pointer text-[13px] font-semibold text-[#374151]">
          Assignment History ({history.assignments.length})
        </summary>
        <ul className="mt-2 space-y-2">
          {history.assignments.length === 0 && <li className="text-xs text-[#9CA3AF]">No changes recorded.</li>}
          {history.assignments.map((a) => (
            <li
              key={`${a.at}-${a.to?.id ?? "none"}`}
              className="border-l-2 border-[#E5E7EB] pl-3 text-[12px] text-[#374151]"
            >
              {assignmentText(a)}
              <p className="text-[11px] text-[#6B7280]">
                {when(a.at)}
                {a.by ? ` · by ${a.by.name}` : ""}
              </p>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
