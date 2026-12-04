"use client";

import { CheckCircle2, Loader2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useDialogFocus } from "@/hooks/use-dialog-focus";

/**
 * A confirmation step in front of every actual approval (a task, a subtask, a design, or one reached from the
 * Approvals page): what is being approved, by whom, which version if any, and an optional remark. Cancel makes no
 * change; Confirm Approval calls the caller's own approval endpoint exactly once while it is pending.
 */
export default function ApprovalConfirmDialog({
  open,
  workName,
  contributorName,
  versionLabel,
  loading,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  workName: string;
  contributorName?: string | null;
  versionLabel?: string | null;
  loading: boolean;
  onCancel: () => void;
  onConfirm: (remark: string) => void;
}) {
  const [remark, setRemark] = useState("");
  const dialogRef = useDialogFocus(open, () => { if (!loading) onCancel(); });

  useEffect(() => {
    if (open) setRemark("");
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <button
        type="button"
        className="absolute inset-0 h-full w-full bg-black/50 backdrop-blur-sm"
        onClick={() => {
          if (!loading) onCancel();
        }}
        aria-label="Close"
      />
      <div
        ref={dialogRef}
        tabIndex={-1}
        aria-label="Confirm approval"
        role="dialog"
        aria-modal="true"
        className="relative flex max-h-[90vh] w-[calc(100%_-_2rem)] max-w-[480px] overflow-y-auto flex-col rounded-2xl bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-150"
      >
        <div className="flex items-center justify-between px-6 pt-6">
          <h3 className="text-[16px] font-semibold text-[#111827]">Confirm Approval</h3>
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#6B7280] transition-colors hover:bg-gray-50 disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="px-6 py-5">
          <p className="text-[13px] text-[#6B7280]">You are approving:</p>
          <div className="mt-2 space-y-1 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-2.5">
            <p className="text-[14px] font-medium text-[#111827]">{workName}</p>
            {(contributorName || versionLabel) && (
              <p className="text-[12px] text-[#6B7280]">
                {contributorName ? `By ${contributorName}` : null}
                {contributorName && versionLabel ? " · " : null}
                {versionLabel ?? null}
              </p>
            )}
          </div>
          <label className="mb-1 mt-4 block text-[13px] font-medium text-[#374151]">
            Remark <span className="text-[#9CA3AF]">(optional)</span>
          </label>
          <textarea
            value={remark}
            onChange={(e) => setRemark(e.target.value)}
            rows={3}
            disabled={loading}
            className="w-full resize-none rounded-lg border border-[#D9DBEA] px-3 py-2 text-[13px] text-[#374151] placeholder:text-[#9CA3AF] outline-none focus:border-[#5665F8] focus:ring-1 focus:ring-[#5665F8] disabled:opacity-50"
            placeholder="Add a note for the record (optional)..."
          />
        </div>
        <div className="flex items-center justify-end gap-3 px-6 py-5">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="inline-flex h-[38px] items-center rounded-lg border border-[#D8DCE8] bg-white px-5 text-[13px] font-medium text-[#5F6799] transition-colors hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(remark.trim())}
            disabled={loading}
            className="inline-flex h-[38px] items-center gap-2 rounded-lg bg-[#22C55E] px-5 text-[13px] font-medium text-white transition-colors hover:bg-[#16A34A] disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            {loading ? "Approving..." : "Confirm Approval"}
          </button>
        </div>
      </div>
    </div>
  );
}
