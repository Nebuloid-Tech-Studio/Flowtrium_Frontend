"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import TableCard, { paginate } from "@/components/dashboard/TableCard";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import OrganizationFilterSelect, { ALL_ORGANIZATIONS } from "@/components/super-admin/OrganizationFilterSelect";
import WorkzenUpgradeRequestModal from "@/components/super-admin/WorkzenUpgradeRequestModal";
import { authFetch } from "@/lib/utils";
import type { AdminUpgradeRequestRow } from "@/types/workzen-upgrade-request";

// UNTESTED and NOT MOUNTED (Step 7). A separate section from the signup Access Requests. Mounting it is part of
// the approved backend activation: until the endpoint is mounted, this panel would only show its error state.

const PER_PAGE = 8;

const statusFilters = [
  { label: "All", value: "ALL" },
  { label: "Pending", value: "PENDING" },
  { label: "Approved", value: "APPROVED" },
  { label: "Rejected", value: "REJECTED" },
] as const;

const statusBadge = {
  PENDING: { variant: "warning", label: "Pending" },
  APPROVED: { variant: "success", label: "Approved" },
  REJECTED: { variant: "danger", label: "Rejected" },
} as const;

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default function WorkzenRequestsPanel({ organizations }: { organizations: { id: string; companyName: string }[] }) {
  const [status, setStatus] = useState<string>("ALL");
  const [organizationId, setOrganizationId] = useState<string>(ALL_ORGANIZATIONS);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // The server filters by status and organization. Search runs on the rows it returned.
  const list = useQuery({
    queryKey: ["admin-upgrade-requests", status, organizationId],
    retry: false,
    queryFn: async (): Promise<AdminUpgradeRequestRow[]> => {
      const params = new URLSearchParams();
      if (status !== "ALL") params.set("status", status);
      if (organizationId !== ALL_ORGANIZATIONS) params.set("organizationId", organizationId);
      const res = await authFetch(`/admin/upgrade-requests${params.toString() ? `?${params}` : ""}`);
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.message || "Could not load WorkZen requests.");
      }
      return (await res.json()).data as AdminUpgradeRequestRow[];
    },
  });

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    const rows = list.data ?? [];
    if (!term) return rows;
    return rows.filter(
      (row) =>
        (row.organizationName ?? "").toLowerCase().includes(term) ||
        (row.requestedBy.name ?? "").toLowerCase().includes(term) ||
        (row.requestedBy.email ?? "").toLowerCase().includes(term),
    );
  }, [list.data, search]);

  const { page: safePage, rows } = paginate(filtered, page, PER_PAGE);

  return (
    <>
      {list.isError && (
        <div className="mb-3 flex items-center justify-between gap-3 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-3 text-[12px] text-[#7F1D1D]">
          <span>{list.error instanceof Error ? list.error.message : "Could not load WorkZen requests."}</span>
          <Button variant="outline" size="sm" onClick={() => list.refetch()}>
            Retry
          </Button>
        </div>
      )}

      <TableCard
        title="WorkZen Requests"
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
        searchPlaceholder="Search by organization or requester..."
        toolbar={
          <OrganizationFilterSelect
            organizations={organizations}
            value={organizationId}
            onChange={(value) => {
              setOrganizationId(value);
              setPage(1);
            }}
          />
        }
        columns={["Organization", "Requested by", "Requested", "Status", "Actions"]}
        emptyText={
          list.isLoading
            ? "Loading WorkZen requests…"
            : list.isError
              ? "WorkZen requests are unavailable right now."
              : "No WorkZen requests match these filters."
        }
        total={filtered.length}
        page={safePage}
        perPage={PER_PAGE}
        onPageChange={setPage}
      >
        {rows.map((row) => (
          <tr key={row.id} className="h-[44px] border-b border-[#D9DBEA]/50 last:border-0">
            <td className="px-4 py-0 text-[11px] font-medium text-[#080D69]">{row.organizationName ?? "—"}</td>
            <td className="px-3 py-0 text-[11px] text-[#5F6799]">
              {row.requestedBy.name ?? "—"}
              {row.requestedBy.email && <span className="block text-[10px] text-[#5F6799]/80">{row.requestedBy.email}</span>}
            </td>
            <td className="px-3 py-0 text-[11px] text-[#5F6799]">{formatDate(row.createdAt)}</td>
            <td className="px-3 py-0">
              <Badge variant={statusBadge[row.status].variant}>{statusBadge[row.status].label}</Badge>
            </td>
            <td className="px-3 py-0">
              <Button size="sm" variant="ghost" onClick={() => setSelectedId(row.id)}>
                View details
              </Button>
            </td>
          </tr>
        ))}
      </TableCard>

      {selectedId && (
        <WorkzenUpgradeRequestModal
          requestId={selectedId}
          onClose={() => setSelectedId(null)}
          onChanged={() => list.refetch()}
        />
      )}
    </>
  );
}
