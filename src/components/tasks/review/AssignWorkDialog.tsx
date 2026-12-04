"use client";

import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useDialogFocus } from "@/hooks/use-dialog-focus";
import { getWorkHistory } from "@/services/work-history.service";

function messageOf(err: unknown): string {
  return (err as { message?: string } | null)?.message || "Something went wrong. Please try again.";
}

/**
 * Who does this work from now on. For a revision the current assignee can be kept; for a reassignment someone else is
 * chosen. Used for tasks, subtasks and designs alike; the server lists who may be chosen and checks the choice again.
 */
export default function AssignWorkDialog({
  mode,
  title,
  workTaskId,
  onConfirm,
  onClose,
}: {
  mode: "revision" | "reassign";
  title: string;
  /** The task or subtask whose assignee is kept or changed. */
  workTaskId: string;
  onConfirm: (choice: { assigneeId: number | null; instructions: string | null }) => Promise<void>;
  onClose: () => void;
}) {
  const {
    data,
    isLoading,
    error: loadError,
  } = useQuery({
    queryKey: ["work-history", workTaskId],
    queryFn: () => getWorkHistory(workTaskId),
    staleTime: 0,
  });
  const [keep, setKeep] = useState(mode === "revision");
  const [assigneeId, setAssigneeId] = useState("");
  const [instructions, setInstructions] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dialogRef = useDialogFocus(true, () => { if (!saving) onClose(); });

  const current = data?.currentAssignee ?? null;
  const others = (data?.assignees ?? []).filter((p) => p.id !== current?.id);
  const keeping = keep && current !== null;
  const ready = !saving && !!data && (keeping || assigneeId !== "");

  async function confirm() {
    if (!ready) return;
    setSaving(true);
    setError(null);
    try {
      await onConfirm({
        assigneeId: keeping ? null : Number(assigneeId),
        instructions: instructions.trim() || null,
      });
      onClose();
    } catch (err) {
      setError(messageOf(err));
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="assign-work-title"
    >
      <button
        type="button"
        aria-label="Close"
        className="absolute inset-0 h-full w-full bg-black/50 backdrop-blur-sm"
        onClick={() => {
          if (!saving) onClose();
        }}
      />
      <div className="relative flex max-h-[90vh] w-full max-w-[480px] overflow-y-auto flex-col gap-4 rounded-2xl bg-white p-6 text-left shadow-2xl">
        <h2 id="assign-work-title" className="text-[16px] font-semibold text-[#111827]">
          {title}
        </h2>
        <p className="text-[13px] text-[#374151]">
          {mode === "revision"
            ? "The same work is reopened. A corrected design becomes its next version and is approved again."
            : "The current assignee can no longer change this work. Their submissions and history stay theirs."}
        </p>
        {isLoading && <Loader2 className="h-5 w-5 animate-spin text-[#5665F8]" />}
        {loadError && <p className="text-[12px] font-medium text-[#DC2626]">{messageOf(loadError)}</p>}
        {data && mode === "revision" && current && (
          <fieldset className="flex flex-col gap-2 text-[13px] text-[#374151]">
            <legend className="mb-1 font-medium">Who makes the revision?</legend>
            <label className="flex items-center gap-2">
              <input type="radio" name="revision-assignee" checked={keep} onChange={() => setKeep(true)} />
              Retain current assignee ({current.name})
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" name="revision-assignee" checked={!keep} onChange={() => setKeep(false)} />
              Reassign to someone else
            </label>
          </fieldset>
        )}
        {data && !keeping && (
          <label className="flex flex-col gap-1.5 text-[13px] font-medium text-[#374151]">
            New assignee
            <select
              value={assigneeId}
              onChange={(e) => setAssigneeId(e.target.value)}
              className="h-10 rounded-lg border border-[#D8DCE8] bg-white px-3 text-[13px] font-normal text-[#111827] outline-none focus:border-[#5665F8]"
            >
              <option value="">Choose a person</option>
              {others.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
        )}
        {data && mode === "revision" && (
          <label className="flex flex-col gap-1.5 text-[13px] font-medium text-[#374151]">
            Instructions (optional)
            <textarea
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              rows={3}
              maxLength={2000}
              placeholder="The reviewer's feedback is passed on as well."
              className="rounded-lg border border-[#D8DCE8] px-3 py-2 text-[13px] font-normal text-[#111827] outline-none focus:border-[#5665F8]"
            />
          </label>
        )}
        {error && <p className="text-[12px] font-medium text-[#DC2626]">{error}</p>}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="inline-flex h-9 items-center rounded-lg border border-[#D8DCE8] bg-white px-4 text-[13px] font-medium text-[#374151] disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={confirm}
            disabled={!ready}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#030526] px-4 text-[13px] font-medium text-white hover:bg-[#0a0f3a] disabled:opacity-50"
          >
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {mode === "revision" ? "Request Revision" : "Reassign"}
          </button>
        </div>
      </div>
    </div>
  );
}
