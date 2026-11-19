"use client";

import { FileEdit, Info } from "lucide-react";
import { useState } from "react";
import WorkzenEmptyState from "@/components/attendance/workzen/WorkzenEmptyState";
import WorkzenNotice from "@/components/attendance/workzen/WorkzenNotice";
import { formatClock, formatDay } from "@/components/attendance/workzen/helpers";
import {
  FIELD_CONTROL,
  FIELD_LABEL,
  FILTER_BAR,
} from "@/components/attendance/workzen/styles";
import PageHeader from "@/components/navigation/PageHeader";
import { useMyWorkzenCorrections } from "@/hooks/use-workzen-correction";
import type { WorkzenCorrectionStatus } from "@/types/workzen-correction";

const PAGE_SIZE = 20;

const TYPE_LABEL: Record<string, string> = {
  CREATE_SESSION: "New session",
  UPDATE_SESSION: "Update session",
};

const STATUS_LABEL: Record<WorkzenCorrectionStatus, string> = {
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected",
};

const STATUS_TONE: Record<WorkzenCorrectionStatus, string> = {
  PENDING: "bg-amber-50 text-amber-700",
  APPROVED: "bg-emerald-50 text-emerald-700",
  REJECTED: "bg-rose-50 text-rose-700",
};

/**
 * Read-only correction history for any role, backed by Flowtrium's WorkZen personal corrections
 * endpoint (/organization/workzen/me/corrections). Submitting, approving or rejecting a correction is
 * not supported here — those actions still only exist in WorkZen itself.
 */
export default function CorrectionsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<string>("");

  const query = useMyWorkzenCorrections({
    page,
    limit: PAGE_SIZE,
    status: status || undefined,
  });
  const data = query.data;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Corrections"
        subtitle="Attendance correction requests recorded in WorkZen."
      />

      <div className="flex items-start gap-3 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#6B7280]" />
        <p className="text-[12px] text-[#6B7280]">
          This page shows your correction request history only. To submit a
          new attendance correction, go to WorkZen directly — Flowtrium does
          not yet support submitting, approving or rejecting corrections.
        </p>
      </div>

      {query.isLoading && (
        <div className="h-[280px] animate-pulse rounded-xl bg-gray-100" />
      )}

      {!!query.error && <WorkzenNotice error={query.error} isOwner={false} />}

      {data && !data.mapped && (
        <WorkzenEmptyState title="Your Flowtrium account is not linked to a WorkZen employee">
          WorkZen has no approved employee record for your account yet, so no
          correction history is shown. An Owner must submit the employee link
          and approve it in WorkZen.
        </WorkzenEmptyState>
      )}

      {data && data.mapped && (
        <>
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
              </select>
            </label>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
            <div className="flex items-center justify-between border-b border-[#F3F4F6] px-4 py-3">
              <h3 className="flex items-center gap-2 text-[14px] font-semibold text-[#111827]">
                <FileEdit className="h-4 w-4 text-[#4F46E5]" />
                Correction requests
              </h3>
              <span className="text-[12px] text-[#6B7280]">
                {data.meta.total} requests
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-[13px]">
                <thead className="bg-[#F9FAFB] text-[12px] text-[#6B7280]">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Type</th>
                    <th className="px-4 py-2.5 font-medium">Work date</th>
                    <th className="px-4 py-2.5 font-medium">Requested times</th>
                    <th className="px-4 py-2.5 font-medium">Reason</th>
                    <th className="px-4 py-2.5 font-medium">Status</th>
                    <th className="px-4 py-2.5 font-medium">Submitted</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-4 py-10 text-center text-[13px] text-[#6B7280]"
                      >
                        No correction requests recorded in WorkZen for this filter.
                      </td>
                    </tr>
                  )}
                  {data.items.map((row) => (
                    <tr key={row.id} className="border-t border-[#F3F4F6] text-[#374151]">
                      <td className="px-4 py-2.5 font-medium text-[#111827]">
                        {TYPE_LABEL[row.requestType] ?? row.requestType}
                      </td>
                      <td className="px-4 py-2.5">{formatDay(row.workDate)}</td>
                      <td className="px-4 py-2.5">
                        {formatClock(row.requestedStartedAt)} – {formatClock(row.requestedEndedAt)}
                      </td>
                      <td className="max-w-[220px] truncate px-4 py-2.5" title={row.reason}>
                        {row.reason}
                      </td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[12px] ${STATUS_TONE[row.status]}`}
                        >
                          {STATUS_LABEL[row.status]}
                        </span>
                        {row.status === "REJECTED" && row.rejectionReason && (
                          <p className="mt-0.5 text-[11px] text-[#9CA3AF]" title={row.rejectionReason}>
                            {row.rejectionReason}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-2.5">{formatDay(row.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {data.meta.totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-[#F3F4F6] px-4 py-3 text-[13px] text-[#6B7280]">
                <span>
                  Page {data.meta.page} of {data.meta.totalPages}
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
                    disabled={page >= data.meta.totalPages}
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
