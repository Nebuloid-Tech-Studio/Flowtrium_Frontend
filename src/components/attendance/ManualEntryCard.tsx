"use client";

import { useState } from "react";
import { useAttendanceEntries } from "@/hooks/use-attendance-entries";
import type {
  AttendanceEntryRequest,
  EntryWorkMode,
} from "@/types/attendance-entry";

const STATUS_STYLE: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-700",
  APPROVED: "bg-green-50 text-green-700",
  REJECTED: "bg-red-50 text-red-700",
};

const STATUS_LABEL: Record<string, string> = {
  PENDING: "Waiting for approval",
  APPROVED: "Approved",
  REJECTED: "Rejected",
};

const WORK_MODES: { value: EntryWorkMode; label: string }[] = [
  { value: "WFO", label: "Office" },
  { value: "WFH", label: "Home" },
  { value: "ON_SITE", label: "On site" },
];

function dateInput(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function formatWhen(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function errorOf(err: unknown) {
  return err instanceof Error ? err.message : "Something went wrong. Please try again.";
}

export default function ManualEntryCard({ canDecide }: { canDecide: boolean }) {
  const { mine, pending, submit, decide } = useAttendanceEntries(canDecide);
  const [open, setOpen] = useState(false);
  // Default to yesterday: a forgotten day is usually a past one, and today's 17:00 may still be ahead.
  const [date, setDate] = useState(() => dateInput(new Date(Date.now() - 86400000)));
  const [start, setStart] = useState("09:00");
  const [end, setEnd] = useState("17:00");
  const [workMode, setWorkMode] = useState<EntryWorkMode>("WFO");
  const [reason, setReason] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [actionError, setActionError] = useState<string | null>(null);

  function closeForm() {
    if (submit.isPending) return;
    setOpen(false);
    setFormError(null);
  }

  function send() {
    setFormError(null);
    if (!date || !start || !end) return setFormError("Choose a date and both times.");
    const startedAt = new Date(`${date}T${start}`);
    const endedAt = new Date(`${date}T${end}`);
    if (endedAt <= startedAt) return setFormError("The end time must be after the start time.");
    if (endedAt.getTime() > Date.now()) return setFormError("A manual entry cannot end in the future.");
    if (reason.trim().length < 3) return setFormError("Give a reason of at least 3 characters.");
    submit.mutate(
      {
        startedAt: startedAt.toISOString(),
        endedAt: endedAt.toISOString(),
        workMode,
        reason: reason.trim(),
      },
      {
        onSuccess: () => {
          setOpen(false);
          setReason("");
        },
        onError: (err) => setFormError(errorOf(err)),
      },
    );
  }

  function decideRow(row: AttendanceEntryRequest, decision: "APPROVE" | "REJECT") {
    setActionError(null);
    decide.mutate(
      { id: row.id, decision, note: notes[row.id] },
      { onError: (err) => setActionError(errorOf(err)) },
    );
  }

  const myRows: AttendanceEntryRequest[] = mine.data ?? [];
  const pendingRows: AttendanceEntryRequest[] = pending.data ?? [];

  return (
    <section className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-[#111827]">Manual attendance</h2>
          <p className="text-xs text-[#6B7280]">
            Forgot to clock in with your device? Ask for the time to be added. A manager or the Owner
            approves it before it counts.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded-lg bg-[#030526] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a0f3a]"
        >
          Request manual entry
        </button>
      </div>

      <div>
        <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-[#6B7280]">My requests</h3>
        {mine.isLoading ? (
          <p className="text-xs text-[#9CA3AF]">Loading...</p>
        ) : myRows.length === 0 ? (
          <p className="text-xs text-[#9CA3AF]">You have not asked for any manual entries.</p>
        ) : (
          <ul className="divide-y divide-[#F3F4F6]">
            {myRows.map((row) => (
              <li key={row.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                <div className="min-w-0">
                  <p className="text-[#111827]">
                    {formatWhen(row.startedAt)} to {new Date(row.endedAt).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
                  </p>
                  <p className="truncate text-xs text-[#6B7280]">{row.reason}</p>
                  {row.decisionNote && (
                    <p className="text-xs text-[#6B7280]">Note: {row.decisionNote}</p>
                  )}
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLE[row.status] ?? ""}`}>
                  {STATUS_LABEL[row.status] ?? row.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {canDecide && (
        <div className="border-t border-[#F3F4F6] pt-4">
          <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-[#6B7280]">
            Waiting for your decision
          </h3>
          {actionError && <p role="alert" className="mb-2 text-xs text-red-600">{actionError}</p>}
          {pending.isLoading ? (
            <p className="text-xs text-[#9CA3AF]">Loading...</p>
          ) : pendingRows.length === 0 ? (
            <p className="text-xs text-[#9CA3AF]">Nothing is waiting for you.</p>
          ) : (
            <ul className="divide-y divide-[#F3F4F6]">
              {pendingRows.map((row) => (
                <li key={row.id} className="space-y-2 py-3 text-sm">
                  <div>
                    <p className="font-medium text-[#111827]">{row.employeeName ?? "Employee"}</p>
                    <p className="text-xs text-[#374151]">
                      {formatWhen(row.startedAt)} to {new Date(row.endedAt).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
                      {" · "}
                      {WORK_MODES.find((m) => m.value === row.workMode)?.label ?? row.workMode}
                    </p>
                    <p className="text-xs text-[#6B7280]">Reason: {row.reason}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      value={notes[row.id] ?? ""}
                      onChange={(e) => setNotes((prev) => ({ ...prev, [row.id]: e.target.value }))}
                      placeholder="Note (optional)"
                      maxLength={500}
                      className="h-9 min-w-[180px] flex-1 rounded-lg border border-gray-200 px-3 text-xs"
                    />
                    <button
                      type="button"
                      disabled={decide.isPending}
                      onClick={() => decideRow(row, "APPROVE")}
                      className="h-9 rounded-lg bg-green-600 px-3 text-xs font-medium text-white hover:bg-green-700 disabled:opacity-50"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      disabled={decide.isPending}
                      onClick={() => decideRow(row, "REJECT")}
                      className="h-9 rounded-lg border border-red-200 bg-white px-3 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      Reject
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <button
            type="button"
            className="absolute inset-0 h-full w-full bg-black/50"
            onClick={closeForm}
            aria-label="Close"
          />
          <div role="dialog" aria-modal="true" className="relative w-[min(92vw,460px)] space-y-4 rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-[#111827]">Request manual entry</h3>
            <p className="text-xs text-[#6B7280]">
              Only past times can be added, up to 60 days back. A manager or the Owner must approve it.
            </p>
            <label className="block text-xs text-gray-600">
              Date
              <input
                type="date"
                value={date}
                max={dateInput(new Date())}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs text-gray-600">
                Start
                <input
                  type="time"
                  value={start}
                  onChange={(e) => setStart(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                />
              </label>
              <label className="block text-xs text-gray-600">
                End
                <input
                  type="time"
                  value={end}
                  onChange={(e) => setEnd(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                />
              </label>
            </div>
            <label className="block text-xs text-gray-600">
              Where you worked
              <select
                value={workMode}
                onChange={(e) => setWorkMode(e.target.value as EntryWorkMode)}
                className="mt-1 block w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
              >
                {WORK_MODES.map((m) => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </select>
            </label>
            <label className="block text-xs text-gray-600">
              Reason
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                maxLength={500}
                rows={3}
                placeholder="For example: forgot to check in from my laptop"
                className="mt-1 block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
              />
            </label>
            {formError && <p role="alert" className="text-sm text-red-600">{formError}</p>}
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={closeForm}
                disabled={submit.isPending}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-600 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={send}
                disabled={submit.isPending}
                className="rounded-lg bg-[#030526] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
              >
                {submit.isPending ? "Sending..." : "Send request"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
