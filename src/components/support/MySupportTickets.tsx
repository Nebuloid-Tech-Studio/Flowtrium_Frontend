"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import CreateSupportTicketModal from "@/components/support/CreateSupportTicketModal";
import SupportTicketDetailModal from "@/components/support/SupportTicketDetailModal";
import { listMyTickets } from "@/services/support-ticket.service";
import { CATEGORY_LABELS, STATUS_LABELS } from "@/types/support-ticket";

// UNTESTED and NOT MOUNTED (Step 9). The list for the Help & Support page. Owners see every ticket in their
// organization; other members see only their own. The server decides which, not this component.

const PER_PAGE = 10;

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default function MySupportTickets() {
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  // Set only from the modal's onCreated, which runs after the server confirmed the ticket.
  const [confirmed, setConfirmed] = useState(false);

  const list = useQuery({
    queryKey: ["support-tickets", "mine", page],
    queryFn: () => listMyTickets(page, PER_PAGE),
    retry: false,
  });

  const totalPages = list.data ? Math.max(1, Math.ceil(list.data.total / PER_PAGE)) : 1;

  return (
    <Card className="p-0">
      <div className="flex items-center justify-between gap-3 border-b border-[#E5E7EB] px-5 py-4">
        <h3 className="text-[15px] font-semibold text-[#111827]">My support tickets</h3>
        <Button
          size="sm"
          onClick={() => {
            setConfirmed(false);
            setCreating(true);
          }}
        >
          Create Support Ticket
        </Button>
      </div>

      {confirmed && (
        <p role="status" className="border-b border-[#E5E7EB] bg-[#F0FDF4] px-5 py-2.5 text-[12px] text-[#15803D]">
          Your ticket was submitted to Flowtrium support. We will reply here.
        </p>
      )}

      {list.isLoading && <p className="px-5 py-8 text-center text-[13px] text-[#6B7280]">Loading tickets…</p>}

      {list.isError && (
        <div className="flex flex-col items-center gap-3 px-5 py-8 text-center">
          <p className="text-[13px] text-[#6B7280]">
            {list.error instanceof Error ? list.error.message : "Your tickets could not be loaded."}
          </p>
          <Button variant="outline" size="sm" onClick={() => list.refetch()}>
            Try again
          </Button>
        </div>
      )}

      {list.data && list.data.items.length === 0 && (
        <p className="px-5 py-8 text-center text-[13px] text-[#6B7280]">No support tickets yet.</p>
      )}

      {list.data && list.data.items.length > 0 && (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-[#F9FAFB] text-[11px] font-semibold text-[#6B7280]">
                  <th className="px-5 py-2.5">Ticket</th>
                  <th className="px-3 py-2.5">Subject</th>
                  <th className="px-3 py-2.5">Category</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5">Created</th>
                  <th className="px-3 py-2.5">Updated</th>
                  <th className="px-3 py-2.5" aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {list.data.items.map((ticket) => (
                  <tr key={ticket.id} className="border-t border-[#E5E7EB] text-[12px] text-[#374151]">
                    <td className="px-5 py-3 font-mono text-[11px] text-[#6B7280]">{ticket.id.slice(0, 8)}</td>
                    <td className="px-3 py-3 font-medium text-[#111827]">{ticket.subject}</td>
                    <td className="px-3 py-3">{CATEGORY_LABELS[ticket.category]}</td>
                    <td className="px-3 py-3">
                      <Badge variant={ticket.status === "RESOLVED" || ticket.status === "CLOSED" ? "success" : "info"}>
                        {STATUS_LABELS[ticket.status]}
                      </Badge>
                    </td>
                    <td className="px-3 py-3">{formatDate(ticket.createdAt)}</td>
                    <td className="px-3 py-3">{formatDate(ticket.updatedAt)}</td>
                    <td className="px-3 py-3">
                      <Button size="sm" variant="ghost" onClick={() => setOpenId(ticket.id)}>
                        View details
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between border-t border-[#E5E7EB] px-5 py-3 text-[12px] text-[#6B7280]">
            <span>
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                Previous
              </Button>
              <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                Next
              </Button>
            </div>
          </div>
        </>
      )}

      {creating && (
        <CreateSupportTicketModal
          onClose={() => setCreating(false)}
          onCreated={() => {
            setConfirmed(true);
            setPage(1);
          }}
        />
      )}
      {openId && <SupportTicketDetailModal ticketId={openId} onClose={() => setOpenId(null)} />}
    </Card>
  );
}
