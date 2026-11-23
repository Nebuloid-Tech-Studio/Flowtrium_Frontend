"use client";

import { Loader2, X } from "lucide-react";
import { useEffect, useState } from "react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { authFetch } from "@/lib/utils";

// UNTESTED. Step 5: review popup for existing organization signup requests.
// Uses only the existing approve and reject endpoints. No new fields are sent or displayed.

/** The fields this popup reads. They are a subset of the existing list response. */
export interface AccessRequestDetail {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  requestedRole: string;
  companyName?: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED";
  organizationId?: string | null;
  approvedAt?: string | null;
  rejectionReason?: string | null;
  createdAt: string;
  updatedAt: string;
}

interface AccessRequestDetailModalProps {
  /** The request from the latest list, or null if it is no longer in the list. */
  request: AccessRequestDetail | null;
  onClose: () => void;
  /** Called after a successful approve or reject, so the page reloads its lists. */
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

export default function AccessRequestDetailModal({ request, onClose, onChanged }: AccessRequestDetailModalProps) {
  const [busy, setBusy] = useState<"approve" | "reject" | null>(null);
  const [reason, setReason] = useState("");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && busy === null) onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose, busy]);

  const name = request ? `${request.firstName} ${request.lastName}`.trim() : "";

  async function approve() {
    // Ignored while another action runs, and once the request is no longer pending.
    if (busy !== null || !request || request.status !== "PENDING") return;
    const company = request.companyName ? ` for ${request.companyName}` : "";
    if (!window.confirm(`Approve ${name}${company}? Their organization and account will be created, and a password setup email will be sent.`)) {
      return;
    }

    setBusy("approve");
    setFeedback(null);
    try {
      const res = await authFetch(`/access/approve-access/${request.id}`, { method: "POST" });
      if (!res.ok) throw new Error(await readMessage(res, "Approval failed. Nothing was changed."));
      const body = await res.json();
      setFeedback({ type: "success", message: body.message || "Access approved." });
      onChanged();
    } catch (err) {
      setFeedback({ type: "error", message: err instanceof Error ? err.message : "Approval failed. Nothing was changed." });
    } finally {
      setBusy(null);
    }
  }

  async function reject() {
    if (busy !== null || !request || request.status !== "PENDING") return;
    const trimmed = reason.trim();
    if (!trimmed) {
      setFeedback({ type: "error", message: "Enter a rejection reason. It is emailed to the applicant." });
      return;
    }
    if (!window.confirm(`Reject ${name}? The reason below will be emailed to ${request.email}.`)) return;

    setBusy("reject");
    setFeedback(null);
    try {
      const res = await authFetch(`/access/reject-access/${request.id}`, {
        method: "POST",
        body: JSON.stringify({ rejectionReason: trimmed }),
      });
      if (!res.ok) throw new Error(await readMessage(res, "Rejection failed. Nothing was changed."));
      setFeedback({ type: "success", message: "Request rejected." });
      setReason("");
      onChanged();
    } catch (err) {
      setFeedback({ type: "error", message: err instanceof Error ? err.message : "Rejection failed. Nothing was changed." });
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
        aria-label="Close access request details"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="access-request-detail-title"
        className="relative w-full max-w-[560px] max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 id="access-request-detail-title" className="truncate text-[16px] font-semibold text-[#080D69]">
              Access request{request ? ` #${request.id}` : ""}
            </h2>
            <p className="mt-0.5 text-[11px] text-[#5F6799]">Review a new organization signup</p>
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

        {!request ? (
          <p className="py-12 text-center text-[13px] text-[#5F6799]">
            This request is no longer in the list. Close this window and refresh the page.
          </p>
        ) : (
          <div className="space-y-5">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-[12px]">
              <div>
                <dt className="text-[#5F6799]">Request ID</dt>
                <dd className="mt-0.5 text-[#080D69]">{request.id}</dd>
              </div>
              <div>
                <dt className="text-[#5F6799]">Status</dt>
                <dd className="mt-0.5">
                  <Badge variant={statusBadge[request.status].variant}>{statusBadge[request.status].label}</Badge>
                </dd>
              </div>
              <div>
                <dt className="text-[#5F6799]">Applicant</dt>
                <dd className="mt-0.5 text-[#080D69]">{name || "—"}</dd>
              </div>
              <div>
                <dt className="text-[#5F6799]">Requested role</dt>
                <dd className="mt-0.5 text-[#080D69]">{request.requestedRole}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-[#5F6799]">Email</dt>
                <dd className="mt-0.5 break-all text-[#080D69]">{request.email}</dd>
              </div>
              <div>
                <dt className="text-[#5F6799]">Phone</dt>
                <dd className="mt-0.5 text-[#080D69]">{request.phoneNumber || "—"}</dd>
              </div>
              <div>
                <dt className="text-[#5F6799]">Requested organization</dt>
                <dd className="mt-0.5 text-[#080D69]">{request.companyName || "—"}</dd>
              </div>
              <div>
                <dt className="text-[#5F6799]">Requested on</dt>
                <dd className="mt-0.5 text-[#080D69]">{formatDateTime(request.createdAt)}</dd>
              </div>
              {request.status === "APPROVED" && (
                <div>
                  <dt className="text-[#5F6799]">Approved on</dt>
                  <dd className="mt-0.5 text-[#080D69]">{formatDateTime(request.approvedAt)}</dd>
                </div>
              )}
              {request.status !== "PENDING" && (
                <div>
                  <dt className="text-[#5F6799]">Last updated</dt>
                  <dd className="mt-0.5 text-[#080D69]">{formatDateTime(request.updatedAt)}</dd>
                </div>
              )}
            </dl>

            {request.status === "REJECTED" && (
              <section className="rounded-xl border border-[#D9DBEA] p-4">
                <h3 className="text-[13px] font-semibold text-[#080D69]">Rejection reason</h3>
                <p className="mt-2 whitespace-pre-line text-[12px] text-[#5F6799]">
                  {request.rejectionReason || "No reason was recorded."}
                </p>
              </section>
            )}

            {request.status === "PENDING" && (
              <section className="rounded-xl border border-[#D9DBEA] p-4">
                <h3 className="text-[13px] font-semibold text-[#080D69]">Review</h3>
                <p className="mt-1 text-[11px] text-[#5F6799]">
                  Approving creates the organization and account and emails a password setup link. To reject, enter a
                  reason. It is emailed to the applicant and saved on the request.
                </p>

                <label className="mt-3 block text-[11px] font-medium text-[#5F6799]" htmlFor="access-request-reason">
                  Rejection reason (required to reject)
                </label>
                <textarea
                  id="access-request-reason"
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  maxLength={1000}
                  rows={3}
                  disabled={busy !== null}
                  className="mt-1 w-full resize-y rounded-md border border-[#D9DBEA] p-2.5 text-[12px] text-[#080D69] outline-none focus:border-[#080D69] disabled:opacity-60"
                />

                <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={busy !== null}
                    onClick={reject}
                    className="gap-2"
                  >
                    {busy === "reject" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    {busy === "reject" ? "Rejecting…" : "Reject request"}
                  </Button>
                  <Button size="sm" disabled={busy !== null} onClick={approve} className="gap-2">
                    {busy === "approve" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    {busy === "approve" ? "Approving…" : "Approve request"}
                  </Button>
                </div>
              </section>
            )}

            {feedback && (
              <p
                role="status"
                className={`text-[11px] ${feedback.type === "success" ? "text-[#16A34A]" : "text-[#EF4444]"}`}
              >
                {feedback.message}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
