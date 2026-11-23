"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, X } from "lucide-react";
import { useEffect, useState } from "react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import SupportTicketConversation from "@/components/support/SupportTicketConversation";
import { getMyTicket, replyToMyTicket } from "@/services/support-ticket.service";
import { CATEGORY_LABELS, STATUS_LABELS } from "@/types/support-ticket";

// UNTESTED and NOT MOUNTED (Step 9). Shows a ticket and its conversation. A reply appears only after the server
// confirms it: the conversation is refetched from the server, never edited locally.

export default function SupportTicketDetailModal({ ticketId, onClose }: { ticketId: string; onClose: () => void }) {
  const queryClient = useQueryClient();
  const [reply, setReply] = useState("");
  const [replyError, setReplyError] = useState<string | null>(null);

  const ticket = useQuery({
    queryKey: ["support-tickets", "mine", ticketId],
    queryFn: () => getMyTicket(ticketId),
    retry: false,
  });

  const send = useMutation({
    mutationFn: () => replyToMyTicket(ticketId, reply.trim()),
    onSuccess: (updated) => {
      setReply("");
      queryClient.setQueryData(["support-tickets", "mine", ticketId], updated);
      queryClient.invalidateQueries({ queryKey: ["support-tickets", "mine"] });
    },
  });

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !send.isPending) onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose, send.isPending]);

  function submitReply() {
    if (send.isPending) return;
    const text = reply.trim();
    if (text.length < 1 || text.length > 5000) {
      setReplyError("A reply must be between 1 and 5000 characters.");
      return;
    }
    setReplyError(null);
    send.mutate();
  }

  const data = ticket.data;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 h-full w-full bg-black/50 backdrop-blur-sm"
        onClick={() => {
          if (!send.isPending) onClose();
        }}
        aria-label="Close ticket"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="support-ticket-detail-title"
        className="relative w-full max-w-[640px] max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 id="support-ticket-detail-title" className="truncate text-[16px] font-semibold text-[#080D69]">
              {data?.subject ?? "Support ticket"}
            </h2>
            <p className="mt-0.5 text-[11px] text-[#5F6799]">Ticket {ticketId.slice(0, 8)}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (!send.isPending) onClose();
            }}
            className="rounded-md p-1 text-[#5F6799] hover:bg-gray-100"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {ticket.isLoading && (
          <div className="flex items-center justify-center gap-2 py-16 text-[13px] text-[#5F6799]">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading ticket…
          </div>
        )}

        {ticket.isError && (
          <div className="flex flex-col items-center gap-3 py-12 text-center">
            <p className="text-[13px] text-[#080D69]">
              {ticket.error instanceof Error ? ticket.error.message : "This ticket could not be loaded."}
            </p>
            <Button variant="outline" size="sm" onClick={() => ticket.refetch()}>
              Try again
            </Button>
          </div>
        )}

        {data && (
          <div className="space-y-5">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-[12px]">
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
                <dt className="text-[#5F6799]">Opened by</dt>
                <dd className="text-[#080D69]">{data.createdByName ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-[#5F6799]">Last updated</dt>
                <dd className="text-[#080D69]">{new Date(data.updatedAt).toLocaleDateString("en-GB")}</dd>
              </div>
            </dl>

            <SupportTicketConversation messages={data.messages} />

            {data.canReply ? (
              <div className="space-y-2 border-t border-[#E5E7EB] pt-4">
                <label htmlFor="support-reply" className="block text-[11px] font-medium text-[#5F6799]">
                  Reply
                </label>
                <textarea
                  id="support-reply"
                  value={reply}
                  onChange={(event) => setReply(event.target.value)}
                  rows={3}
                  maxLength={5000}
                  disabled={send.isPending}
                  className="w-full resize-y rounded-md border border-[#D9DBEA] p-2.5 text-[13px] text-[#080D69]"
                />
                {(replyError || send.isError) && (
                  <p role="alert" className="text-[12px] text-[#EF4444]">
                    {replyError ?? (send.error instanceof Error ? send.error.message : "The reply was not sent.")}
                  </p>
                )}
                <div className="flex justify-end">
                  <Button size="sm" disabled={send.isPending} onClick={submitReply} className="gap-2">
                    {send.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    {send.isPending ? "Sending…" : "Send reply"}
                  </Button>
                </div>
              </div>
            ) : (
              <p className="border-t border-[#E5E7EB] pt-4 text-[12px] text-[#6B7280]">
                This ticket is closed. Create a new ticket for a new question.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
