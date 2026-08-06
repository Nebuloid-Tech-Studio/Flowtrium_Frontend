"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send, X, XCircle } from "lucide-react";
import Card from "@/components/ui/Card";
import {
  useSubmitForReview,
  useApproveTask,
  useRejectTask,
} from "@/hooks/use-task-review";
import type { ApprovalInfo, TaskReviewPermissions } from "@/types/task";

function getErrorMessage(err: unknown): string {
  const e = err as { message?: string; errors?: string[] } | null;
  return e?.message || e?.errors?.[0] || "Something went wrong. Please try again.";
}

export default function ReviewActionsCard({
  taskId,
  permissions,
  approval,
}: {
  taskId: string;
  permissions: TaskReviewPermissions;
  approval: ApprovalInfo;
}) {
  const submitMutation = useSubmitForReview(taskId);
  const approveMutation = useApproveTask(taskId);
  const rejectMutation = useRejectTask(taskId);

  const [rejectOpen, setRejectOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  const canDoAny =
    permissions.canSubmitReview || permissions.canApprove || permissions.canReject;
  if (!canDoAny) return null;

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
      setError("A rejection reason is required.");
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
      <Card className="p-5">
        <h3 className="mb-3 text-sm font-semibold text-[#080D69]">
          Review Actions
        </h3>
        {approval?.approvalRequired && (
          <p className="mb-3 text-[12px] text-[#5F6799]">
            {approval.currentStage
              ? `Awaiting approval from ${approval.waitingFor}.`
              : "No approval currently pending."}
          </p>
        )}
        <div className="space-y-2">
          {permissions.canSubmitReview && (
            <button
              type="button"
              onClick={() => submitMutation.mutate()}
              disabled={submitMutation.isPending}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#5665F8] px-3 py-2 text-[12px] font-medium text-white hover:bg-[#4754e6] disabled:opacity-50 transition-colors"
            >
              {submitMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              {submitMutation.isPending ? "Submitting..." : "Submit For Review"}
            </button>
          )}
          {permissions.canApprove && (
            <button
              type="button"
              onClick={() => approveMutation.mutate()}
              disabled={approveMutation.isPending}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#22C55E] px-3 py-2 text-[12px] font-medium text-white hover:bg-[#16a34a] disabled:opacity-50 transition-colors"
            >
              {approveMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              {approveMutation.isPending ? "Approving..." : "Approve"}
            </button>
          )}
          {permissions.canReject && (
            <button
              type="button"
              onClick={openReject}
              disabled={rejectMutation.isPending}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#EF4444] px-3 py-2 text-[12px] font-medium text-white hover:bg-[#DC2626] disabled:opacity-50 transition-colors"
            >
              {rejectMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <XCircle className="h-4 w-4" />
              )}
              {rejectMutation.isPending ? "Rejecting..." : "Reject"}
            </button>
          )}
        </div>
      </Card>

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
              <h3 className="text-lg font-bold text-[#111827]">Reject Task</h3>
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
              <label className="mb-1 block text-[13px] font-medium text-[#374151]">
                Reason for rejection
              </label>
              <textarea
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
                className="inline-flex h-10 items-center rounded-[10px] border border-[#D8DCE8] bg-white px-[18px] text-[14px] font-medium text-[#5F6799] transition-colors hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleReject}
                disabled={rejectMutation.isPending || !reason.trim()}
                className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-[#EF4444] px-[18px] text-[14px] font-medium text-white transition-colors hover:bg-[#DC2626] disabled:opacity-50"
              >
                {rejectMutation.isPending && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                {rejectMutation.isPending ? "Rejecting..." : "Reject"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}