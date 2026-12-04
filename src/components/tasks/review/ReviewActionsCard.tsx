"use client";

import { CheckCircle2, Loader2, RotateCcw, Send, X } from "lucide-react";
import { useState } from "react";
import Card from "@/components/ui/Card";
import WorkflowContext from "./WorkflowContext";
import {
  useApproveTask,
  useRejectTask,
  useSubmitForReview,
} from "@/hooks/use-task-review";
import { useDesignDeliverables } from "@/hooks/use-deliverables";
import { decodeAccessToken } from "@/lib/utils";
import type { DesignGateSummary, TaskReviewPermissions } from "@/types/task";
import { designGateNotice } from "@/lib/design-decision";
import ApprovalConfirmDialog from "@/components/ui/ApprovalConfirmDialog";

function getErrorMessage(err: unknown): string {
  const e = err as { message?: string; errors?: string[] } | null;
  return (
    e?.message || e?.errors?.[0] || "Something went wrong. Please try again."
  );
}

export default function ReviewActionsCard({
  taskId,
  taskTitle,
  assigneeName,
  permissions,
  assigneeId,
  statusName,
  isCompleted,
  waitingFor,
  designGate,
}: {
  taskId: string;
  /** Shown in the approval confirmation dialog. */
  taskTitle?: string;
  assigneeName?: string | null;
  permissions: TaskReviewPermissions;
  assigneeId: number | null;
  statusName: string | null | undefined;
  isCompleted: boolean;
  waitingFor: string | null;
  /** The server's summary of the task's required designs. While they are not approved, task-level review waits. */
  designGate?: DesignGateSummary | null;
}) {
  const submitMutation = useSubmitForReview(taskId);
  const approveMutation = useApproveTask(taskId);
  const rejectMutation = useRejectTask(taskId);

  const [rejectOpen, setRejectOpen] = useState(false);
  const [approveOpen, setApproveOpen] = useState(false);
  const [completedOpen, setCompletedOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  const currentUser = decodeAccessToken();
  const isAssignee = !!currentUser?.userId && currentUser.userId === assigneeId;
  const isUnderReview = (statusName || "").toLowerCase() === "under review";

  // The only drafts the server returns are your own (or ones shared with you to submit).
  const { data: designs } = useDesignDeliverables(taskId);
  const draftCount = (designs ?? []).filter((d) => d.latestVersion?.approvalStatus === "DRAFT").length;

  // One submission for the whole task: it sends your draft designs and moves the task into review. The assignee
  // submits; someone else who prepared drafts of their own may too.
  const showSubmit =
    (isAssignee || draftCount > 0) &&
    permissions.canSubmitReview &&
    !isCompleted &&
    !isUnderReview;
  // Who may approve or reject is decided by the server, which never lets people sign off
  // their own work; the one exception is the Owner.
  // While required designs are not approved, the task-level actions are replaced by a notice. The server withholds
  // the same actions, so this only explains the state.
  const designNotice = isUnderReview && !isCompleted ? designGateNotice(designGate) : null;
  // Every previously submitted design was withdrawn by the assignee. Shown only to people who may decide the task; the
  // reviewer keeps the authority to approve or request revision. Withdrawal approves and completes nothing.
  const withdrawnNotice =
    isUnderReview && !isCompleted && designGate?.allRequiredWithdrawn === true && (permissions.canApprove || permissions.canReject);
  const showApprove = permissions.canApprove && !designNotice;
  const showReject = permissions.canReject && !designNotice;
  const showWaiting = isAssignee && isUnderReview && !showApprove && !designNotice;
  // On a finished task the same action is the Owner sending it back for changes.
  const isReopen = showReject && isCompleted;
  const rejectLabel = isReopen ? "Reopen Task" : "Request Revision";
  const rejectPendingLabel = isReopen ? "Reopening..." : "Sending back...";

  // Under review, the assignee submits the required designs that were never submitted: the review is waiting for them.
  const showSubmitBlocking =
    isAssignee && isUnderReview && !isCompleted && (designs ?? []).some((d) => d.canSubmitUnsubmitted === true);
  const hasContent =
    showSubmit || showWaiting || showApprove || showReject || !!designNotice || withdrawnNotice || showSubmitBlocking;
  if (!hasContent) return null;

  function openReject() {
    setReason("");
    setError(null);
    setRejectOpen(true);
  }

  function closeReject() {
    if (rejectMutation.isPending) return;
    setRejectOpen(false);
    setError(null);
  }

  function handleReject() {
    if (!reason.trim()) {
      setError(
        isReopen
          ? "A comment explaining what to change is required."
          : "Tell the assignee what to change.",
      );
      return;
    }
    setError(null);
    rejectMutation.mutate(reason.trim(), {
      onSuccess: () => {
        setRejectOpen(false);
        setReason("");
      },
      onError: (err) => setError(getErrorMessage(err)),
    });
  }

  return (
    <>
      <Card className="border-[#E5E7EB] p-5">
        <h3 className="mb-4 text-[16px] font-semibold text-[#111827]">
          Review Actions
        </h3>
        <div className="space-y-3">
          {showSubmit && <WorkflowContext title={draftCount > 0 ? "Ready to submit" : "Ready for review"}>Submit the task when the required work is ready. Reviewers will receive your current submission.</WorkflowContext>}
          {showApprove && !isCompleted && <WorkflowContext title={designGate?.satisfied && (designGate.requiredCount ?? 0) > 0 ? "Design review complete" : "Review required"}>Review the remaining task requirements before approving or requesting revisions.</WorkflowContext>}
          {isCompleted && <WorkflowContext title="Review complete" tone="complete">The current task is complete. Reopening starts a new revision cycle and preserves earlier decisions.</WorkflowContext>}
          {withdrawnNotice && (
            <output className="block rounded-lg border border-[#D8DCE8] bg-[#F9FAFB] px-3 py-2.5 text-[12px] text-[#374151]">
              All previously submitted designs have been withdrawn by the assignee.
            </output>
          )}
          {designNotice && (
            <WorkflowContext title={designNotice.title}>{designNotice.body}</WorkflowContext>
          )}
          {showWaiting && (
            <WorkflowContext title="Awaiting approval" tone="waiting">Your submission is pending {waitingFor ?? "Project Manager"} review. No action is required at this stage.</WorkflowContext>
          )}
          {showSubmitBlocking && (
            <p className="text-[12px] text-[#6B7280]">
              A required design was never submitted. Submit it so the review can approve the task.
            </p>
          )}
          {showSubmitBlocking && (
            <button
              type="button"
              onClick={() => {
                setError(null);
                submitMutation.mutate(undefined, { onError: (err) => setError(getErrorMessage(err)) });
              }}
              disabled={submitMutation.isPending}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#030526] px-3 py-2 text-[12px] font-medium text-white hover:bg-[#0a0f3a] transition-colors disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              {submitMutation.isPending ? "Submitting..." : "Submit required design"}
            </button>
          )}
          {showSubmit && draftCount > 0 && (
            <p className="text-[12px] text-[#6B7280]">
              {draftCount === 1 ? "1 draft design" : `${draftCount} draft designs`} will be shared with reviewers.
            </p>
          )}
          {showSubmit && (
            <button
              type="button"
              onClick={() => {
                setError(null);
                submitMutation.mutate(undefined, {
                  onError: (err) => setError(getErrorMessage(err)),
                });
              }}
              disabled={submitMutation.isPending}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#030526] px-3 py-2 text-[12px] font-medium text-white hover:bg-[#0a0f3a] transition-colors disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              {submitMutation.isPending ? "Submitting..." : "Submit For Review"}
            </button>
          )}
          {(showApprove || showReject) && (
            <div className="flex flex-wrap items-center gap-4">
              {showApprove && (
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setApproveOpen(true);
                  }}
                  disabled={approveMutation.isPending}
                  className="flex h-[38px] w-[140px] items-center justify-center gap-2 rounded-lg bg-[#030526] text-[13px] font-medium text-white transition-all duration-150 hover:bg-[#0a0f3a] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#030526] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {approveMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  {approveMutation.isPending ? "Approving..." : "Approve"}
                </button>
              )}
              {showReject && (
                <button
                  type="button"
                  onClick={openReject}
                  disabled={rejectMutation.isPending}
                  className="flex h-[38px] w-[140px] items-center justify-center gap-2 rounded-lg border border-[#FECACA] bg-white text-[13px] font-medium text-[#DC2626] transition-colors duration-150 hover:bg-[#FEF2F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EF4444] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {rejectMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : isReopen ? (
                    <RotateCcw className="h-4 w-4" />
                  ) : (
                    <X className="h-4 w-4" />
                  )}
                  {rejectMutation.isPending ? rejectPendingLabel : rejectLabel}
                </button>
              )}
            </div>
          )}
        </div>
        {error && (
          <div className="mt-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[12px] font-medium text-[#DC2626]">
            {error}
          </div>
        )}
      </Card>

      <ApprovalConfirmDialog
        open={approveOpen}
        workName={taskTitle || "This task"}
        contributorName={assigneeName ?? null}
        loading={approveMutation.isPending}
        onCancel={() => {
          if (!approveMutation.isPending) setApproveOpen(false);
        }}
        onConfirm={(remark) => {
          approveMutation.mutate(remark || undefined, {
            onSuccess: () => {
              setApproveOpen(false);
              setCompletedOpen(true);
            },
            onError: (err) => setError(getErrorMessage(err)),
          });
        }}
      />

      {completedOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <button
            type="button"
            className="absolute inset-0 h-full w-full bg-black/50 backdrop-blur-sm"
            onClick={() => setCompletedOpen(false)}
            aria-label="Close"
          />
          <div
            role="dialog"
            aria-modal="true"
            className="relative flex w-[400px] flex-col items-center rounded-2xl bg-white px-6 py-8 text-center shadow-2xl animate-in fade-in zoom-in-95 duration-150"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#DCFCE7]">
              <CheckCircle2 className="h-8 w-8 text-[#16A34A]" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-[#111827]">Task completed</h3>
            <p className="mt-1 text-[13px] text-[#6B7280]">
              The work was approved and the task is now marked Completed.
            </p>
            <button
              type="button"
              onClick={() => setCompletedOpen(false)}
              className="mt-6 inline-flex h-[38px] items-center rounded-lg bg-[#030526] px-6 text-[13px] font-medium text-white hover:bg-[#0a0f3a]"
            >
              OK
            </button>
          </div>
        </div>
      )}

      {rejectOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <button
            type="button"
            className="absolute inset-0 h-full w-full bg-black/50 backdrop-blur-sm"
            onClick={closeReject}
            aria-label="Close modal"
          />
          <div
            role="dialog"
            aria-modal="true"
            className="relative flex w-[520px] flex-col rounded-2xl bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-150"
          >
            <div className="flex items-center justify-between px-6 pt-6">
              <h3 className="text-lg font-bold text-[#111827]">
                {isReopen ? "Reopen Task" : "Request a Revision"}
              </h3>
              <button
                type="button"
                onClick={closeReject}
                disabled={rejectMutation.isPending}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#6B7280] transition-colors hover:bg-gray-50 disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="px-6 py-5">
              <label
                htmlFor="reject-reason"
                className="mb-1 block text-[13px] font-medium text-[#374151]"
              >
                {isReopen ? "Comment for the assignee" : "What needs to change"}
              </label>
              <textarea
                id="reject-reason"
                rows={4}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Explain what needs to be revised..."
                className="w-full resize-none rounded-lg border border-[#D9DBEA] px-3 py-2 text-[14px] outline-none focus:border-[#5665F8]"
              />
              {error && (
                <div className="mt-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] font-medium text-[#DC2626]">
                  {error}
                </div>
              )}
            </div>
            <div className="flex items-center justify-end gap-3 px-6 py-5">
              <button
                type="button"
                onClick={closeReject}
                disabled={rejectMutation.isPending}
                className="inline-flex h-[38px] items-center rounded-lg border border-[#D8DCE8] bg-white px-5 text-[13px] font-medium text-[#5F6799] transition-colors hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleReject}
                disabled={rejectMutation.isPending || !reason.trim()}
                className="inline-flex h-[38px] items-center gap-2 rounded-lg bg-[#EF4444] px-5 text-[13px] font-medium text-white transition-colors hover:bg-[#DC2626] disabled:opacity-50"
              >
                {rejectMutation.isPending && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                {rejectMutation.isPending ? rejectPendingLabel : rejectLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
