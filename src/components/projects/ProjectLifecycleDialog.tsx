"use client";

import { Loader2, X } from "lucide-react";
import { useEffect } from "react";
import { useProjectLifecycle } from "@/hooks/use-set-project-status";
import { type LifecycleAction, lifecycleErrorOf, targetStatus } from "@/lib/project-lifecycle";

/**
 * Confirms completing or reopening a project, and sends the request. The buttons are disabled while it runs, so it is
 * sent once. If the server refuses, its reasons are shown here. Mount it only while it is open.
 */
export default function ProjectLifecycleDialog({
  action,
  projectId,
  projectName,
  onClose,
  onDone,
}: {
  action: LifecycleAction;
  projectId: string;
  projectName: string;
  onClose: () => void;
  /** Called after success, to reload data that is not held in the query cache. */
  onDone?: () => void;
}) {
  const change = useProjectLifecycle();
  const pending = change.isPending;
  const error = change.error ? lifecycleErrorOf(change.error, action) : null;
  const completing = action === "complete";

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape" && !pending) onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, pending]);

  function confirm() {
    if (pending) return;
    change.mutate(
      { projectId, status: targetStatus(action) },
      {
        onSuccess: () => {
          onDone?.();
          onClose();
        },
      },
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 h-full w-full bg-black/50 backdrop-blur-sm"
        onClick={() => {
          if (!pending) onClose();
        }}
        aria-label="Close"
        tabIndex={-1}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-lifecycle-title"
        className="relative flex max-h-[85vh] w-full max-w-[480px] flex-col rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between px-6 pt-6">
          <h3 id="project-lifecycle-title" className="text-lg font-bold text-[#111827]">
            {completing ? "Mark project complete?" : "Reopen project?"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            aria-label="Close dialog"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#6B7280] hover:bg-gray-50 disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="overflow-y-auto px-6 py-4">
          <p className="text-[13px] text-[#374151]">
            {completing
              ? `"${projectName}" will be marked Completed. Its tasks become read-only until it is reopened.`
              : `"${projectName}" becomes active again. Completed tasks stay completed and their approvals are kept.`}
          </p>
          {error && (
            <div
              role="alert"
              className="mt-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] text-[#B91C1C]"
            >
              <p className="font-medium">{error.message}</p>
              {error.items.length > 0 && (
                <ul className="mt-2 list-disc space-y-1 pl-4">
                  {error.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
        <div className="flex items-center justify-end gap-3 px-6 pb-6">
          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            className="inline-flex h-[38px] items-center rounded-lg border border-[#D8DCE8] bg-white px-5 text-[13px] font-medium text-[#5F6799] hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={confirm}
            disabled={pending}
            className="inline-flex h-[38px] items-center gap-2 rounded-lg bg-[#030526] px-5 text-[13px] font-medium text-white hover:bg-[#0a0f3a] disabled:opacity-50"
          >
            {pending && <Loader2 className="h-4 w-4 animate-spin" />}
            {pending
              ? completing
                ? "Completing..."
                : "Reopening..."
              : completing
                ? "Mark complete"
                : "Reopen project"}
          </button>
        </div>
      </div>
    </div>
  );
}
