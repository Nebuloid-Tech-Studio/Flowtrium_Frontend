"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, Loader2, RotateCcw } from "lucide-react";
import AssignWorkDialog from "@/components/tasks/review/AssignWorkDialog";
import WorkflowContext from "@/components/tasks/review/WorkflowContext";
import AnchoredMenu from "@/components/ui/AnchoredMenu";
import { useDialogFocus } from "@/hooks/use-dialog-focus";
import { reopenReasonIsValid, showsChangeDecision, showsRequestRevision } from "@/lib/design-decision";
import {
  listRevisionSubtasks,
  reopenDeliverableVersion,
  type RevisionSubtaskSummary,
} from "@/services/deliverable.service";
import { requestRevision } from "@/services/work-history.service";
import type { DeliverableListItem, DeliverableVersion } from "@/types/deliverable";

type ReopenTarget = "PENDING_APPROVAL" | "CHANGES_REQUESTED" | "REJECTED";

const REOPEN_OPTIONS: Array<{ target: ReopenTarget; label: string; hint: string }> = [
  { target: "PENDING_APPROVAL", label: "Reopen for review", hint: "Back to Under Review, waiting for a decision" },
  { target: "CHANGES_REQUESTED", label: "Request changes", hint: "Needs changes from the designer" },
  { target: "REJECTED", label: "Reject design", hint: "Rejected, with the reason kept" },
];

export interface DesignRevisionActionsProps {
  taskId: string;
  design: DeliverableListItem;
  /** The parent task is completed. A decision change then also reopens the task (the server allows that to the Owner only). */
  taskCompleted?: boolean;
  /** The version being looked at. Its server flags decide which actions show. */
  version: DeliverableVersion | null;
  /** Called after a change, so the page reloads the design, its history and the approval counts. */
  onChanged: () => void;
}

/**
 * The actions on a design's decision: request a revision of a rejected or changes-requested design, and change an approved
 * decision (reopen, request changes, reject). A revision reopens the work the design belongs to, with its current assignee
 * or another one. Each action appears only when the server flags it for this viewer; the server checks again on every
 * request. Revision subtasks made in the past stay listed for the people who may open them.
 */
export default function DesignRevisionActions({
  taskId,
  design,
  taskCompleted = false,
  version,
  onChanged,
}: DesignRevisionActionsProps) {
  const deliverableId = design.id;
  const deliverableName = design.name;
  const [linked, setLinked] = useState<RevisionSubtaskSummary[] | null>(null);
  const [linkedError, setLinkedError] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const [reopenTarget, setReopenTarget] = useState<ReopenTarget | null>(null);
  const [revisionOpen, setRevisionOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const versionId = version?.id ?? null;

  useEffect(() => {
    let cancelled = false;
    listRevisionSubtasks(taskId, deliverableId)
      .then((res) => {
        if (cancelled) return;
        setLinked(res.data ?? []);
        setLinkedError(false);
      })
      .catch(() => {
        if (cancelled) return;
        setLinkedError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [taskId, deliverableId, versionId]);

  if (!version) return null;

  return (
    <div className="flex w-full flex-col gap-2">
      <div className="flex flex-wrap items-center justify-end gap-2">
        {showsRequestRevision(design, version) && (
          <button
            type="button"
            onClick={() => {
              setNotice(null);
              setRevisionOpen(true);
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#5665F8] bg-white px-4 text-[13px] font-medium text-[#3B45C9] transition-colors hover:bg-[#F5F6FF] focus-visible:outline-2 focus-visible:outline-[#5665F8]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {design.fromSubtask ? "Assign to Someone Else" : "Request Revision"}
          </button>
        )}
        {showsChangeDecision(version) && (
          <div>
            <button
              ref={menuButton}
              type="button"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D8DCE8] bg-white px-4 text-[13px] font-medium text-[#374151] transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-[#5665F8]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Change decision
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            {menuOpen && (
              <AnchoredMenu anchorRef={menuButton} label="Change decision" onClose={() => setMenuOpen(false)}>
                {REOPEN_OPTIONS.map((option) => (
                  <button
                    key={option.target}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      menuButton.current?.focus();
                      setMenuOpen(false);
                      setReopenTarget(option.target);
                    }}
                    className="flex w-full flex-col rounded-md px-3 py-2 text-left hover:bg-gray-50 focus-visible:bg-gray-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#5665F8]"
                  >
                    <span className="text-[13px] font-medium text-[#111827]">{option.label}</span>
                    <span className="text-[11px] text-[#6B7280]">{option.hint}</span>
                  </button>
                ))}
              </AnchoredMenu>
            )}
          </div>
        )}
      </div>

      {design.revisionRequest && (
        <WorkflowContext title={design.fromSubtask ? "Awaiting contributor" : "Corrections required"} tone="revision">
          Revision {design.revisionRequest.round} requested
          {design.revisionRequest.versionNumber !== null ? ` on v${design.revisionRequest.versionNumber}` : ""}
          {design.fromSubtask ? ". It is being corrected on the subtask." : ". Waiting for the corrected version."}
          {design.fromSubtask && design.originSubtaskId && (
            <>
              {" "}
              <Link href={`/tasks/${taskId}/subtasks/${design.originSubtaskId}`} className="underline">
                Open the subtask
              </Link>
            </>
          )}
        </WorkflowContext>
      )}

      {notice && (
        <p role="status" className="text-right text-xs font-medium text-[#047857]">
          {notice}
        </p>
      )}

      {linkedError && <p className="text-right text-xs text-[#9CA3AF]">Revision subtasks could not be loaded.</p>}
      {linked && linked.length > 0 && (
        <ul className="flex flex-col gap-1 text-right text-xs text-[#374151]" aria-label="Revision subtasks">
          {linked.map((row) => (
            <li key={row.subtaskId}>
              <Link href={`/tasks/${row.parentTaskId}/subtasks/${row.subtaskId}`} className="font-medium text-[#5665F8] hover:underline">
                {row.title}
              </Link>
              {row.status && <span className="ml-2 text-[#6B7280]">{row.status}</span>}
            </li>
          ))}
        </ul>
      )}

      {revisionOpen && (
        <AssignWorkDialog
          mode={design.fromSubtask ? "reassign" : "revision"}
          title={`Request a revision of ${deliverableName}`}
          workTaskId={design.originSubtaskId ?? taskId}
          onClose={() => setRevisionOpen(false)}
          onConfirm={async (choice) => {
            const result = await requestRevision(taskId, { deliverableId, versionId: version.id, ...choice });
            const where = result.taskId === taskId ? "This work" : "The subtask";
            setNotice(
              result.created
                ? `Revision requested. ${where} is open for the correction.`
                : "This revision was already requested.",
            );
            onChanged();
          }}
        />
      )}

      <ReopenDialog
        target={reopenTarget}
        deliverableName={deliverableName}
        taskId={taskId}
        deliverableId={deliverableId}
        taskCompleted={taskCompleted}
        version={version}
        onClose={() => setReopenTarget(null)}
        onDone={(target) => {
          setReopenTarget(null);
          setNotice(
            target === "PENDING_APPROVAL"
              ? "Design reopened for review."
              : target === "CHANGES_REQUESTED"
                ? "Changes requested. The earlier approval is no longer the current decision."
                : "Design rejected. The earlier approval is no longer the current decision.",
          );
          onChanged();
        }}
      />
    </div>
  );
}

/** Asks for the reason before a previously approved design's decision is changed. */
function ReopenDialog({
  target,
  deliverableName,
  taskId,
  deliverableId,
  taskCompleted,
  version,
  onClose,
  onDone,
}: {
  target: ReopenTarget | null;
  deliverableName: string;
  taskId: string;
  deliverableId: string;
  taskCompleted: boolean;
  version: DeliverableVersion;
  onClose: () => void;
  onDone: (target: ReopenTarget) => void;
}) {
  const [reason, setReason] = useState("");
  const [reopenTask, setReopenTask] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dialogRef = useDialogFocus(target !== null, () => {
    if (!submitting) onClose();
  });

  useEffect(() => {
    if (target) {
      setReason("");
      setReopenTask(false);
      setError(null);
    }
  }, [target]);

  if (!target) return null;
  const option = REOPEN_OPTIONS.find((o) => o.target === target);
  // A completed task is reopened with the design only after the reviewer confirms it. The server decides who may.
  const needsTaskConfirm = taskCompleted;
  const canConfirm = reopenReasonIsValid(reason) && !submitting && (!needsTaskConfirm || reopenTask);

  async function confirm() {
    if (!target || !canConfirm) return;
    setSubmitting(true);
    setError(null);
    try {
      await reopenDeliverableVersion(taskId, deliverableId, version.id, {
        status: target,
        reason: reason.trim(),
        ...(needsTaskConfirm ? { reopenTask: true } : {}),
      });
      setSubmitting(false);
      onDone(target);
    } catch (err) {
      setSubmitting(false);
      setError((err as { message?: string })?.message || "The decision could not be changed. Reload and try again.");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="reopen-title">
      <button
        type="button"
        aria-label="Close"
        className="absolute inset-0 h-full w-full bg-black/50 backdrop-blur-sm"
        onClick={() => {
          if (!submitting) onClose();
        }}
      />
      <div ref={dialogRef} tabIndex={-1} className="relative flex w-full max-w-[480px] flex-col gap-4 rounded-2xl bg-white p-6 shadow-2xl outline-none">
        <h2 id="reopen-title" className="text-[16px] font-semibold text-[#111827]">
          {option?.label}: {deliverableName}
        </h2>
        <p className="text-[13px] text-[#374151]">
          This design is approved. This change replaces that approval as the current decision. The approval stays in the
          design history, and the reason you give is recorded with the change.
        </p>
        <label className="flex flex-col gap-1.5 text-[13px] font-medium text-[#374151]">
          Reason (required)
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={4}
            maxLength={2000}
            className="rounded-lg border border-[#D8DCE8] px-3 py-2 text-[13px] font-normal text-[#111827] outline-none focus:border-[#5665F8]"
          />
        </label>
        {needsTaskConfirm && (
          <label className="flex items-start gap-2 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3 text-[12px] text-[#92400E]">
            <input
              type="checkbox"
              checked={reopenTask}
              onChange={(e) => setReopenTask(e.target.checked)}
              className="mt-0.5"
            />
            <span>This task is completed. Reopening the design also reopens the task, so it goes back to Assigned.</span>
          </label>
        )}
        {error && <p className="text-[12px] font-medium text-[#DC2626]">{error}</p>}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="inline-flex h-9 items-center rounded-lg border border-[#D8DCE8] bg-white px-4 text-[13px] font-medium text-[#374151] disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={confirm}
            disabled={!canConfirm}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#030526] px-4 text-[13px] font-medium text-white hover:bg-[#0a0f3a] disabled:opacity-50"
          >
            {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {option?.label}
          </button>
        </div>
      </div>
    </div>
  );
}
