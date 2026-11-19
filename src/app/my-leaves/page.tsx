"use client";

import { CalendarRange, PlaneTakeoff, Wallet } from "lucide-react";
import { useState } from "react";
import {
  FIELD_CONTROL,
  FIELD_LABEL,
  FILTER_BAR,
} from "@/components/attendance/workzen/styles";
import WorkzenEmptyState from "@/components/attendance/workzen/WorkzenEmptyState";
import WorkzenNotice from "@/components/attendance/workzen/WorkzenNotice";
import { formatDay } from "@/components/attendance/workzen/helpers";
import PageHeader from "@/components/navigation/PageHeader";
import { useMyWorkzenLeave } from "@/hooks/use-workzen-leave";
import type { WorkzenLeaveRequestStatus } from "@/types/workzen-leave";

const PAGE_SIZE = 20;

const STATUS_LABEL: Record<WorkzenLeaveRequestStatus, string> = {
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  CANCELLED: "Cancelled",
  CANCELLATION_REQUESTED: "Cancellation requested",
};

const STATUS_TONE: Record<WorkzenLeaveRequestStatus, string> = {
  PENDING: "bg-amber-50 text-amber-700",
  APPROVED: "bg-emerald-50 text-emerald-700",
  REJECTED: "bg-rose-50 text-rose-700",
  CANCELLED: "bg-gray-100 text-gray-600",
  CANCELLATION_REQUESTED: "bg-amber-50 text-amber-700",
};

function formatUnits(units: number): string {
  return units === 1 ? "1 day" : `${units} days`;
}

function BalanceCard({
  name,
  isPaid,
  available,
}: {
  name: string;
  isPaid: boolean;
  available: number;
}) {
  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
      <div className="flex items-center gap-2 text-[12px] text-[#6B7280]">
        <Wallet className="h-3.5 w-3.5" />
        {name}
        {!isPaid && (
          <span className="rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] text-gray-600">
            Unpaid
          </span>
        )}
      </div>
      <p className="mt-1.5 text-[22px] font-semibold text-[#111827]">
        {formatUnits(available)}
      </p>
      <p className="mt-1 text-[11px] text-[#9CA3AF]">Available now</p>
    </div>
  );
}

/**
 * Personal leave for any role, backed by Flowtrium's WorkZen personal leave endpoint
 * (/organization/workzen/me/leave). Balances and request history come straight from WorkZen's
 * leave:read integration scope; nothing is applied, cancelled, approved or rejected from here yet.
 */
export default function MyLeavesPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<string>("");

  const query = useMyWorkzenLeave({
    page,
    limit: PAGE_SIZE,
    status: status || undefined,
  });
  const data = query.data;

  return (
    <div className="space-y-4">
      <PageHeader
        title="My Leaves"
        subtitle="Leave balances and requests from WorkZen."
      />

      {query.isLoading && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-[84px] animate-pulse rounded-xl bg-gray-100" />
            ))}
          </div>
          <div className="h-[160px] animate-pulse rounded-xl bg-gray-100" />
        </div>
      )}

      {!!query.error && <WorkzenNotice error={query.error} isOwner={false} />}

      {data && !data.mapped && (
        <WorkzenEmptyState title="Your Flowtrium account is not linked to a WorkZen employee">
          WorkZen has no approved employee record for your account yet, so no
          leave balances or requests are shown. An Owner must submit the
          employee link and approve it in WorkZen.
        </WorkzenEmptyState>
      )}

      {data && data.mapped && (
        <>
          {data.balances.balances.length === 0 ? (
            <WorkzenEmptyState title="No leave types are set up for balances yet">
              WorkZen has not configured a balance-tracked leave type for this
              organisation, so there is nothing to total here. This is not the
              same as having zero days available.
            </WorkzenEmptyState>
          ) : (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {data.balances.balances.map((balance) => (
                <BalanceCard
                  key={balance.id}
                  name={balance.leaveType?.name ?? "Leave"}
                  isPaid={balance.leaveType?.isPaid ?? true}
                  available={balance.availableBalance}
                />
              ))}
            </div>
          )}

          <div className={FILTER_BAR}>
            <label className={FIELD_LABEL}>
              Status
              <select
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value);
                  setPage(1);
                }}
                className={FIELD_CONTROL}
              >
                <option value="">All requests</option>
                <option value="PENDING">Pending</option>
                <option value="APPROVED">Approved</option>
                <option value="REJECTED">Rejected</option>
                <option value="CANCELLED">Cancelled</option>
                <option value="CANCELLATION_REQUESTED">Cancellation requested</option>
              </select>
            </label>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
            <div className="flex items-center justify-between border-b border-[#F3F4F6] px-4 py-3">
              <h3 className="flex items-center gap-2 text-[14px] font-semibold text-[#111827]">
                <PlaneTakeoff className="h-4 w-4 text-[#4F46E5]" />
                Leave requests
              </h3>
              <span className="text-[12px] text-[#6B7280]">
                {data.requests.meta.total} requests
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-[13px]">
                <thead className="bg-[#F9FAFB] text-[12px] text-[#6B7280]">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Type</th>
                    <th className="px-4 py-2.5 font-medium">Dates</th>
                    <th className="px-4 py-2.5 font-medium">Duration</th>
                    <th className="px-4 py-2.5 font-medium">Status</th>
                    <th className="px-4 py-2.5 font-medium">Submitted</th>
                  </tr>
                </thead>
                <tbody>
                  {data.requests.items.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-10 text-center text-[13px] text-[#6B7280]"
                      >
                        <div className="flex flex-col items-center gap-2">
                          <CalendarRange className="h-5 w-5 text-[#9CA3AF]" />
                          No leave requests recorded in WorkZen for this filter.
                        </div>
                      </td>
                    </tr>
                  )}
                  {data.requests.items.map((row) => (
                    <tr key={row.id} className="border-t border-[#F3F4F6] text-[#374151]">
                      <td className="px-4 py-2.5 font-medium text-[#111827]">
                        {row.leaveType?.name ?? "Leave"}
                      </td>
                      <td className="px-4 py-2.5">
                        {row.startDate === row.endDate
                          ? formatDay(row.startDate)
                          : `${formatDay(row.startDate)} – ${formatDay(row.endDate)}`}
                      </td>
                      <td className="px-4 py-2.5">{formatUnits(row.units)}</td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[12px] ${STATUS_TONE[row.status]}`}
                        >
                          {STATUS_LABEL[row.status]}
                        </span>
                      </td>
                      <td className="px-4 py-2.5">{formatDay(row.submittedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {data.requests.meta.totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-[#F3F4F6] px-4 py-3 text-[13px] text-[#6B7280]">
                <span>
                  Page {data.requests.meta.page} of {data.requests.meta.totalPages}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="rounded-lg border px-3 py-1.5 disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={page >= data.requests.meta.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="rounded-lg border px-3 py-1.5 disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
