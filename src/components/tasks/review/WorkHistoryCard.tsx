"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, RotateCcw, UserRoundPen } from "lucide-react";
import { useState } from "react";
import AssignWorkDialog from "@/components/tasks/review/AssignWorkDialog";
import TaskReviewError from "@/components/tasks/review/TaskReviewError";
import TaskReviewSkeleton from "@/components/tasks/review/TaskReviewSkeleton";
import Card from "@/components/ui/Card";
import { refreshReview } from "@/hooks/use-task-review";
import { assignmentText, decisionText, reviewText, versionLabel } from "@/lib/work-history";
import { downloadVersionFile, getWorkHistory, reassignWork, requestRevision } from "@/services/work-history.service";
import type { HistoryRevision, WorkHistory } from "@/types/work-history";

const BUTTON =
  "inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#D8DCE8] bg-white px-3 text-[12px] font-medium text-[#374151] transition-colors hover:bg-gray-50";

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
      <dl className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Fact label="Current Assignee" value={data.currentAssignee?.name ?? "Unassigned"} />
        <Fact label="Original Contributor" value={data.originalContributor?.name ?? "Nothing submitted yet"} />
        <Fact label="Latest Contributor" value={data.latestContributor?.name ?? "Nothing submitted yet"} />
      </dl>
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
      <HistoryLists history={data} />
    </Card>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-[#F6F7FB] px-3 py-2">
      <dt className="text-[11px] text-[#6B7280]">{label}</dt>
      <dd className="text-[13px] font-medium text-[#111827]">{value}</dd>
    </div>
  );
}

function Revisions({ rows }: { rows: HistoryRevision[] }) {
  return (
    <>
      {rows.map((r) => (
        <li key={`revision-${r.round}-${r.at}`} className="border-l-2 border-[#F59E0B] pl-3">
          <p className="text-[12px] text-[#374151]">
            Revision {r.round} requested{r.requestedBy ? ` by ${r.requestedBy.name}` : ""}
            {r.versionNumber !== null ? ` on ${versionLabel(r.versionNumber)}` : ""}
            {r.assignee ? `, for ${r.assignee.name}` : ""}
          </p>
          <p className="text-[11px] text-[#6B7280]">{when(r.at)}</p>
          {r.instructions && (
            <p className="whitespace-pre-wrap break-words text-[11px] text-[#4B5563]">{r.instructions}</p>
          )}
        </li>
      ))}
    </>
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
        <div className="mt-2 max-h-[420px] space-y-4 overflow-y-auto pr-1">
          {!reviewed && <p className="text-xs text-[#9CA3AF]">Nothing submitted yet.</p>}
          {history.designs.map((design) => (
            <section key={design.canonicalDeliverableId} aria-label={design.name}>
              <h4 className="mb-2 text-[12px] font-medium text-[#111827]">{design.name}</h4>
              <ul className="space-y-2">
                {design.versions.map((v) => (
                  <li key={v.versionId} className="border-l-2 border-[#C7CCFB] pl-3">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[12px] text-[#374151]">
                        <span className="font-medium">{versionLabel(v.versionNumber)}</span>
                        {v.madeBy ? ` by ${v.madeBy.name}` : ""}
                        {v.submittedBy && v.submittedBy.name !== v.madeBy?.name
                          ? `, submitted by ${v.submittedBy.name}`
                          : ""}
                      </p>
                      <button
                        type="button"
                        aria-label={`Download ${versionLabel(v.versionNumber)} of ${design.name}`}
                        className="text-[#5F6799] hover:text-[#3B45C9]"
                        onClick={() => {
                          setError(null);
                          downloadVersionFile(v).catch((err: unknown) =>
                            setError(err instanceof Error ? err.message : "This file could not be downloaded."),
                          );
                        }}
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="text-[11px] text-[#6B7280]">{when(v.submittedAt)}</p>
                    {v.decisions.map((d) => (
                      <div key={`${d.stage}-${d.at}`} className="mt-1 text-[11px] text-[#4B5563]">
                        {decisionText(d)} · {when(d.at)}
                        {d.comment && <p className="whitespace-pre-wrap break-words">{d.comment}</p>}
                      </div>
                    ))}
                  </li>
                ))}
                <Revisions rows={design.revisions} />
              </ul>
            </section>
          ))}
          {history.reviews.length > 0 && (
            <section aria-label="Review of the whole work">
              <h4 className="mb-2 text-[12px] font-medium text-[#111827]">Review of the whole work</h4>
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
                <Revisions rows={history.revisions} />
              </ul>
            </section>
          )}
        </div>
      </details>
      <details>
        <summary className="cursor-pointer text-[13px] font-semibold text-[#374151]">
          Assignment History ({history.assignments.length})
        </summary>
        <ul className="mt-2 max-h-[280px] space-y-2 overflow-y-auto pr-1">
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
