"use client";

import { useQuery } from "@tanstack/react-query";
import { Loader2, X } from "lucide-react";
import { useEffect, useState } from "react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { authFetch } from "@/lib/utils";
import type { AdminUpgradeRequestDetail } from "@/types/workzen-upgrade-request";

// UNTESTED and NOT MOUNTED (Step 7). Review popup for WorkZen upgrade requests only. It is separate from the
// signup Access Requests popup, and it calls only the upgrade-request endpoints.

interface WorkzenUpgradeRequestModalProps {
  requestId: string;
  onClose: () => void;
  /** Called after a confirmed approve or reject, so the list refreshes. */
  onChanged: () => void;
}

async function readMessage(res: Response, fallback: string): Promise<string> {
  try {
    const body = await res.json();
    return body.message || fallback;
  } catch {
    return fallback;
  }
}

function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

const statusBadge = {
  PENDING: { variant: "warning", label: "Pending" },
  APPROVED: { variant: "success", label: "Approved" },
  REJECTED: { variant: "danger", label: "Rejected" },
} as const;

export default function WorkzenUpgradeRequestModal({ requestId, onClose, onChanged }: WorkzenUpgradeRequestModalProps) {
  const detail = useQuery({
    queryKey: ["admin-upgrade-request", requestId],
    retry: false,
    queryFn: async (): Promise<AdminUpgradeRequestDetail> => {
      const res = await authFetch(`/admin/upgrade-requests/${requestId}`);
      if (!res.ok) throw new Error(await readMessage(res, "Could not load this request."));
      return (await res.json()).data as AdminUpgradeRequestDetail;
    },
  });

  const [busy, setBusy] = useState<"approve" | "reject" | null>(null);
  const [note, setNote] = useState("");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && busy === null) onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose, busy]);

  const request = detail.data;
  const pending = request?.status === "PENDING";

  async function act(kind: "approve" | "reject") {
    // Ignored while an action runs, and once the request is no longer pending.
    if (busy !== null || !request || !pending) return;
    const trimmed = note.trim();

    if (kind === "reject" && !trimmed) {
      setFeedback({ type: "error", message: "Enter a reason. It is saved on the request." });
      return;
    }
    const confirmText =
      kind === "approve"
        ? `Approve WorkZen access for ${request.organizationName ?? "this organization"}? WorkZen + Attendance will be enabled for it.`
        : `Reject this WorkZen request from ${request.organizationName ?? "this organization"}? Its WorkZen access will not change.`;
    if (!window.confirm(confirmText)) return;

    setBusy(kind);
    setFeedback(null);
    try {
      const res = await authFetch(`/admin/upgrade-requests/${request.id}/${kind}`, {
        method: "POST",
        body: JSON.stringify({ note: trimmed }),
      });
      if (!res.ok) {
        throw new Error(await readMessage(res, "Nothing was changed. Try again."));
      }
      const body = await res.json();
      setFeedback({ type: "success", message: body.message || (kind === "approve" ? "WorkZen access approved." : "Request rejected.") });
      setNote("");
      await detail.refetch();
      onChanged();
    } catch (err) {
      setFeedback({ type: "error", message: err instanceof Error ? err.message : "Nothing was changed. Try again." });
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 h-full w-full bg-black/50 backdrop-blur-sm"
        onClick={() => {
          if (busy === null) onClose();
        }}
        aria-label="Close WorkZen request details"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="workzen-request-title"
        className="relative w-full max-w-[560px] max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 id="workzen-request-title" className="truncate text-[16px] font-semibold text-[#080D69]">
              WorkZen request
            </h2>
            <p className="mt-0.5 text-[11px] text-[#5F6799]">Upgrade request for an existing organization</p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (busy === null) onClose();
            }}
            className="rounded-md p-1 text-[#5F6799] hover:bg-gray-100"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {detail.isLoading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-[13px] text-[#5F6799]">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading request…
          </div>
        ) : detail.isError || !request ? (
          <div className="flex flex-col items-center gap-3 py-12 text-center">
            <p className="text-[13px] font-medium text-[#080D69]">
              {detail.error instanceof Error ? detail.error.message : "This request could not be found."}
            </p>
            <Button variant="outline" size="sm" onClick={() => detail.refetch()}>
              Retry
            </Button>
          </div>
        ) : (
          <div className="space-y-5">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-[12px]">
              <div className="col-span-2">
                <dt className="text-[#5F6799]">Organization</dt>
                <dd className="mt-0.5 text-[#080D69]">{request.organizationName ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-[#5F6799]">Requested by</dt>
                <dd className="mt-0.5 text-[#080D69]">{request.requestedBy.name ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-[#5F6799]">Requester email</dt>
                <dd className="mt-0.5 break-all text-[#080D69]">{request.requestedBy.email ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-[#5F6799]">Requested on</dt>
                <dd className="mt-0.5 text-[#080D69]">{formatDateTime(request.createdAt)}</dd>
              </div>
              <div>
                <dt className="text-[#5F6799]">Status</dt>
                <dd className="mt-0.5">
                  <Badge variant={statusBadge[request.status].variant}>{statusBadge[request.status].label}</Badge>
                </dd>
              </div>
              {request.status !== "PENDING" && (
                <>
                  <div>
                    <dt className="text-[#5F6799]">Reviewed by</dt>
                    <dd className="mt-0.5 text-[#080D69]">{request.reviewedBy?.name ?? request.reviewedBy?.email ?? "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-[#5F6799]">Reviewed on</dt>
                    <dd className="mt-0.5 text-[#080D69]">{formatDateTime(request.reviewedAt)}</dd>
                  </div>
                </>
              )}
            </dl>

            <section className="rounded-xl border border-[#D9DBEA] p-4">
              <h3 className="text-[13px] font-semibold text-[#080D69]">Message from the requester</h3>
              <p className="mt-2 whitespace-pre-line text-[12px] text-[#5F6799]">
                {request.requestMessage || "No message was included."}
              </p>
            </section>

            {request.reviewNote && (
              <section className="rounded-xl border border-[#D9DBEA] p-4">
                <h3 className="text-[13px] font-semibold text-[#080D69]">Review note</h3>
                <p className="mt-2 whitespace-pre-line text-[12px] text-[#5F6799]">{request.reviewNote}</p>
              </section>
            )}

            {pending && (
              <section className="rounded-xl border border-[#D9DBEA] p-4">
                <h3 className="text-[13px] font-semibold text-[#080D69]">Review</h3>
                <p className="mt-1 text-[11px] text-[#5F6799]">
                  Approving enables WorkZen + Attendance for this organization. Rejecting leaves its access unchanged.
                  A rejection needs a reason, which is saved on the request.
                </p>
                <label htmlFor="workzen-review-note" className="mt-3 block text-[11px] font-medium text-[#5F6799]">
                  Review note (required to reject)
                </label>
                <textarea
                  id="workzen-review-note"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  maxLength={1000}
                  rows={3}
                  disabled={busy !== null}
                  className="mt-1 w-full resize-y rounded-md border border-[#D9DBEA] p-2.5 text-[12px] text-[#080D69] outline-none focus:border-[#080D69] disabled:opacity-60"
                />
                <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-end">
                  <Button variant="outline" size="sm" disabled={busy !== null} onClick={() => act("reject")} className="gap-2">
                    {busy === "reject" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    {busy === "reject" ? "Rejecting…" : "Reject request"}
                  </Button>
                  <Button size="sm" disabled={busy !== null} onClick={() => act("approve")} className="gap-2">
                    {busy === "approve" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    {busy === "approve" ? "Approving…" : "Approve WorkZen access"}
                  </Button>
                </div>
              </section>
            )}

            {feedback && (
              <p role="status" className={`text-[11px] ${feedback.type === "success" ? "text-[#16A34A]" : "text-[#EF4444]"}`}>
                {feedback.message}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
