"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, X } from "lucide-react";
import { useEffect, useState } from "react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import SupportTicketConversation from "@/components/support/SupportTicketConversation";
import { changeTicketStatus, getAdminTicket, replyAsSupport } from "@/services/support-ticket.service";
import { ADMIN_NEXT_STATUSES, CATEGORY_LABELS, STATUS_LABELS, type SupportStatus } from "@/types/support-ticket";

// UNTESTED and NOT MOUNTED (Step 9). Super Admin review of one ticket: conversation, reply, and status change.
// Assignment is not offered: the backend stores assignedTo but exposes no route to set it yet.

export default function SupportTicketReviewModal({ ticketId, onClose, onChanged }: { ticketId: string; onClose: () => void; onChanged: () => void }) {
  const queryClient = useQueryClient();
  const [reply, setReply] = useState("");
  const [nextStatus, setNextStatus] = useState<SupportStatus | "">("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const detail = useQuery({
    queryKey: ["admin-support-ticket", ticketId],
    queryFn: () => getAdminTicket(ticketId),
    retry: false,
  });

  const sendReply = useMutation({
    mutationFn: () => replyAsSupport(ticketId, reply.trim()),
    onSuccess: (updated) => {
      setReply("");
      setNotice("Reply sent.");
      queryClient.setQueryData(["admin-support-ticket", ticketId], updated);
      onChanged();
    },
    onError: (err) => setError(err instanceof Error ? err.message : "The reply was not sent."),
  });

  const changeStatus = useMutation({
    mutationFn: (status: SupportStatus) => changeTicketStatus(ticketId, status),
    onSuccess: (updated) => {
      setNextStatus("");
      setNotice("Status updated.");
      queryClient.setQueryData(["admin-support-ticket", ticketId], updated);
      onChanged();
    },
    onError: (err) => setError(err instanceof Error ? err.message : "The status was not changed."),
  });

  const busy = sendReply.isPending || changeStatus.isPending;

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !busy) onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose, busy]);

  function submitReply() {
    if (busy) return;
    const text = reply.trim();
    if (text.length < 1 || text.length > 5000) {
      setError("A reply must be between 1 and 5000 characters.");
      return;
    }
    setError(null);
    setNotice(null);
    sendReply.mutate();
  }

  function applyStatus() {
    if (busy || !nextStatus || !data) return;
    if (!window.confirm(`Change this ticket from ${STATUS_LABELS[data.status]} to ${STATUS_LABELS[nextStatus]}? The change is recorded in the activity log.`)) {
      return;
    }
    setError(null);
    setNotice(null);
    changeStatus.mutate(nextStatus);
  }

  const data = detail.data;
  const choices = data ? ADMIN_NEXT_STATUSES[data.status] : [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 h-full w-full bg-black/50 backdrop-blur-sm"
        onClick={() => {
          if (!busy) onClose();
        }}
        aria-label="Close ticket review"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="support-review-title"
        className="relative w-full max-w-[680px] max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 id="support-review-title" className="truncate text-[16px] font-semibold text-[#080D69]">
              {data?.subject ?? "Support ticket"}
            </h2>
            <p className="mt-0.5 text-[11px] text-[#5F6799]">
              {data ? `${data.organizationName ?? "Unknown organization"} · ticket ${ticketId.slice(0, 8)}` : `Ticket ${ticketId.slice(0, 8)}`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (!busy) onClose();
            }}
            className="rounded-md p-1 text-[#5F6799] hover:bg-gray-100"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {detail.isLoading && (
          <div className="flex items-center justify-center gap-2 py-16 text-[13px] text-[#5F6799]">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading ticket…
          </div>
        )}

        {detail.isError && (
          <div className="flex flex-col items-center gap-3 py-12 text-center">
            <p className="text-[13px] text-[#080D69]">{detail.error instanceof Error ? detail.error.message : "This ticket could not be loaded."}</p>
            <Button variant="outline" size="sm" onClick={() => detail.refetch()}>
              Retry
            </Button>
          </div>
        )}

        {data && (
          <div className="space-y-5">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-[12px]">
              <div>
                <dt className="text-[#5F6799]">Submitted by</dt>
                <dd className="text-[#080D69]">
                  {data.createdBy?.name ?? "—"}
                  {data.createdBy?.email && <span className="block text-[11px] text-[#5F6799]">{data.createdBy.email}</span>}
                </dd>
              </div>
              <div>
                <dt className="text-[#5F6799]">Category</dt>
                <dd className="text-[#080D69]">{CATEGORY_LABELS[data.category]}</dd>
              </div>
              <div>
                <dt className="text-[#5F6799]">Status</dt>
                <dd>
                  <Badge variant={data.status === "RESOLVED" || data.status === "CLOSED" ? "success" : "info"}>
                    {STATUS_LABELS[data.status]}
                  </Badge>
                </dd>
              </div>
              <div>
                <dt className="text-[#5F6799]">Updated</dt>
                <dd className="text-[#080D69]">{new Date(data.updatedAt).toLocaleDateString("en-GB")}</dd>
              </div>
            </dl>

            <SupportTicketConversation messages={data.messages} />

            {data.status !== "CLOSED" && (
              <section className="space-y-2 border-t border-[#E5E7EB] pt-4">
                <label htmlFor="support-admin-reply" className="block text-[11px] font-medium text-[#5F6799]">
                  Reply as Flowtrium Support
                </label>
                <textarea
                  id="support-admin-reply"
                  value={reply}
                  onChange={(event) => setReply(event.target.value)}
                  rows={3}
                  maxLength={5000}
                  disabled={busy}
                  className="w-full resize-y rounded-md border border-[#D9DBEA] p-2.5 text-[13px] text-[#080D69]"
                />
                <div className="flex justify-end">
                  <Button size="sm" disabled={busy} onClick={submitReply} className="gap-2">
                    {sendReply.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    {sendReply.isPending ? "Sending…" : "Send reply"}
                  </Button>
                </div>
              </section>
            )}

            <section className="space-y-2 border-t border-[#E5E7EB] pt-4">
              <p className="text-[11px] font-medium text-[#5F6799]">Status</p>
              {choices.length === 0 ? (
                <p className="text-[12px] text-[#6B7280]">No further status changes are available for this ticket.</p>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="New status"
                    value={nextStatus}
                    onChange={(event) => setNextStatus(event.target.value as SupportStatus | "")}
                    disabled={busy}
                    className="h-9 rounded-md border border-[#D9DBEA] bg-white px-2.5 text-[13px] text-[#080D69]"
                  >
                    <option value="">Choose a status</option>
                    {choices.map((status) => (
                      <option key={status} value={status}>
                        {STATUS_LABELS[status]}
                      </option>
                    ))}
                  </select>
                  <Button variant="outline" size="sm" disabled={busy || !nextStatus} onClick={applyStatus} className="gap-2">
                    {changeStatus.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    Update status
                  </Button>
                </div>
              )}
            </section>

            {error && (
              <p role="alert" className="text-[12px] text-[#EF4444]">
                {error}
              </p>
            )}
            {notice && (
              <p role="status" className="text-[12px] text-[#16A34A]">
                {notice}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
