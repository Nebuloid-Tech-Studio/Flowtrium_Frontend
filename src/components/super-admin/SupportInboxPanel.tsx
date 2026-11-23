"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import TableCard from "@/components/dashboard/TableCard";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import OrganizationFilterSelect, { ALL_ORGANIZATIONS } from "@/components/super-admin/OrganizationFilterSelect";
import SupportTicketReviewModal from "@/components/support/SupportTicketReviewModal";
import { listAdminTickets } from "@/services/support-ticket.service";
import { CATEGORY_LABELS, STATUS_LABELS, type SupportCategory, type SupportStatus } from "@/types/support-ticket";

// UNTESTED and NOT MOUNTED (Step 9). The Super Admin Support Inbox. Separate from the signup Access Requests and
// the WorkZen requests. Search and filters run on the server, so pagination stays correct.

const PER_PAGE = 10;

const statusFilters = [
  { label: "All", value: "ALL" },
  { label: "Open", value: "OPEN" },
  { label: "In progress", value: "IN_PROGRESS" },
  { label: "Waiting", value: "WAITING_FOR_CUSTOMER" },
  { label: "Resolved", value: "RESOLVED" },
  { label: "Closed", value: "CLOSED" },
] as const;

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default function SupportInboxPanel({ organizations }: { organizations: { id: string; companyName: string }[] }) {
  const [status, setStatus] = useState<string>("ALL");
  const [category, setCategory] = useState<string>("ALL");
  const [organizationId, setOrganizationId] = useState<string>(ALL_ORGANIZATIONS);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const list = useQuery({
    queryKey: ["admin-support-tickets", status, category, organizationId, search, page],
    queryFn: () =>
      listAdminTickets({
        status,
        category,
        organizationId: organizationId === ALL_ORGANIZATIONS ? undefined : organizationId,
        q: search.trim() || undefined,
        page,
        limit: PER_PAGE,
      }),
    retry: false,
  });

  const totalPages = list.data ? Math.max(1, Math.ceil(list.data.total / PER_PAGE)) : 1;

  return (
    <>
      <TableCard
        title="Support Inbox"
        filters={statusFilters}
        activeFilter={status}
        onFilterChange={(value) => {
          setStatus(value);
          setPage(1);
        }}
        search={search}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        searchPlaceholder="Search by subject, organization or ticket ID..."
        toolbar={
          <div className="flex items-center gap-2">
            <select
              aria-label="Category"
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                setPage(1);
              }}
              className="h-[30px] rounded-md border border-[#D9DBEA] bg-white px-2 text-[11px] text-[#5F6799]"
            >
              <option value="ALL">All categories</option>
              {(Object.keys(CATEGORY_LABELS) as SupportCategory[]).map((value) => (
                <option key={value} value={value}>
                  {CATEGORY_LABELS[value]}
                </option>
              ))}
            </select>
            <OrganizationFilterSelect
              organizations={organizations}
              value={organizationId}
              onChange={(value) => {
                setOrganizationId(value);
                setPage(1);
              }}
            />
          </div>
        }
        columns={["Ticket", "Subject", "Organization", "Submitted by", "Category", "Status", "Updated", "Actions"]}
        emptyText={
          list.isLoading ? "Loading tickets…" : list.isError ? "Support tickets are unavailable right now." : "No tickets match these filters."
        }
        total={list.data?.total ?? 0}
        page={Math.min(page, totalPages)}
        perPage={PER_PAGE}
        onPageChange={setPage}
      >
        {(list.data?.items ?? []).map((ticket) => (
          <tr key={ticket.id} className="h-[44px] border-b border-[#D9DBEA]/50 last:border-0">
            <td className="px-4 py-0 font-mono text-[10px] text-[#5F6799]">{ticket.id.slice(0, 8)}</td>
            <td className="px-3 py-0 text-[11px] font-medium text-[#080D69]">{ticket.subject}</td>
            <td className="px-3 py-0 text-[11px] text-[#5F6799]">{ticket.organizationName ?? "—"}</td>
            <td className="px-3 py-0 text-[11px] text-[#5F6799]">
              {ticket.createdBy.name ?? "—"}
              {ticket.createdBy.email && <span className="block text-[10px] text-[#5F6799]/80">{ticket.createdBy.email}</span>}
            </td>
            <td className="px-3 py-0 text-[11px] text-[#5F6799]">{CATEGORY_LABELS[ticket.category]}</td>
            <td className="px-3 py-0">
              <Badge variant={ticket.status === "RESOLVED" || ticket.status === "CLOSED" ? "success" : "info"}>
                {STATUS_LABELS[ticket.status as SupportStatus]}
              </Badge>
            </td>
            <td className="px-3 py-0 text-[11px] text-[#5F6799]">{formatDate(ticket.updatedAt)}</td>
            <td className="px-3 py-0">
              <Button size="sm" variant="ghost" onClick={() => setSelectedId(ticket.id)}>
                View details
              </Button>
            </td>
          </tr>
        ))}
      </TableCard>

      {selectedId && (
        <SupportTicketReviewModal ticketId={selectedId} onClose={() => setSelectedId(null)} onChanged={() => list.refetch()} />
      )}
    </>
  );
}
