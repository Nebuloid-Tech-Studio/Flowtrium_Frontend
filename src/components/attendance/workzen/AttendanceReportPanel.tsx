"use client";

import { Download } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import {
  useOrgWorkzenEmployees,
  useOrgWorkzenSummary,
} from "@/hooks/use-workzen-attendance";
import {
  currentMonthRange,
  downloadCsv,
  formatDay,
  formatHours,
  formatMonth,
  isValidRange,
} from "./helpers";
import WorkzenNotice from "./WorkzenNotice";

/** Owner-only attendance section on the Reports page. Totals and monthly periods, not the session table. */
export default function AttendanceReportPanel() {
  const defaults = useMemo(() => currentMonthRange(), []);
  const [from, setFrom] = useState(defaults.from);
  const [to, setTo] = useState(defaults.to);
  const [employeeId, setEmployeeId] = useState("");
  const valid = isValidRange(from, to);

  const employees = useOrgWorkzenEmployees(true);
  const summary = useOrgWorkzenSummary(valid, {
    from,
    to,
    period: "monthly",
    externalEmployeeId: employeeId || undefined,
  });
  const data = summary.data;

  const exportCsv = () => {
    if (!data) return;
    downloadCsv(`workzen-attendance-report-${from}-to-${to}.csv`, [
      [
        "Month",
        "Working hours (seconds)",
        "Break time (seconds)",
        "Sessions",
        "Days with attendance",
        "Days in period",
      ],
      ...data.periods.map((p) => [
        p.periodStart,
        p.workedSeconds,
        p.breakSeconds,
        p.sessionCount,
        p.activeDays,
        p.daysIncluded,
      ]),
    ]);
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-[16px] font-semibold text-[#111827]">
            Attendance (WorkZen)
          </h2>
          <p className="text-[12px] text-[#6B7280]">
            Only employees linked in WorkZen are included.{" "}
            <Link
              href="/attendance"
              className="font-medium text-[#4F46E5] hover:underline"
            >
              Open organization attendance
            </Link>
          </p>
        </div>
        <Button variant="outline" onClick={exportCsv} disabled={!data}>
          <Download className="mr-2 h-4 w-4" />
          Export CSV
        </Button>
      </div>

      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-[#E5E7EB] bg-white p-4">
        <label className="text-xs text-gray-600">
          From
          <input
            type="date"
            value={from}
            onChange={(event) => setFrom(event.target.value)}
            className="mt-1 block rounded-lg border border-gray-200 px-3 py-2 text-sm"
          />
        </label>
        <label className="text-xs text-gray-600">
          Through
          <input
            type="date"
            value={to}
            onChange={(event) => setTo(event.target.value)}
            className="mt-1 block rounded-lg border border-gray-200 px-3 py-2 text-sm"
          />
        </label>
        <label className="text-xs text-gray-600">
          Employee
          <select
            value={employeeId}
            onChange={(event) => setEmployeeId(event.target.value)}
            disabled={!employees.isSuccess}
            className="mt-1 block min-w-[180px] rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm disabled:opacity-60"
          >
            <option value="">All mapped employees</option>
            {(employees.data?.items ?? []).map((row) => (
              <option
                key={row.externalEmployeeId}
                value={row.externalEmployeeId}
              >
                {row.employee?.name ||
                  row.employee?.email ||
                  row.externalEmployeeId}
              </option>
            ))}
          </select>
        </label>
      </div>

      {!valid && (
        <p role="alert" className="text-sm text-red-600">
          Choose a range of up to 366 days, with the end date on or after the
          start date.
        </p>
      )}

      {valid && summary.isLoading && (
        <div className="h-[200px] animate-pulse rounded-xl bg-gray-100" />
      )}
      {valid && !!summary.error && (
        <WorkzenNotice error={summary.error} isOwner />
      )}

      {valid && data && (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
              <p className="text-[12px] text-[#6B7280]">Working hours</p>
              <p className="mt-1 text-[26px] font-semibold text-[#111827]">
                {formatHours(data.totals.workedSeconds)}
              </p>
            </div>
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
              <p className="text-[12px] text-[#6B7280]">Break time</p>
              <p className="mt-1 text-[26px] font-semibold text-[#111827]">
                {formatHours(data.totals.breakSeconds)}
              </p>
            </div>
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
              <p className="text-[12px] text-[#6B7280]">Sessions</p>
              <p className="mt-1 text-[26px] font-semibold text-[#111827]">
                {data.totals.sessionCount}
              </p>
            </div>
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
              <p className="text-[12px] text-[#6B7280]">Days with attendance</p>
              <p className="mt-1 text-[26px] font-semibold text-[#111827]">
                {data.totals.activeDays}
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
            {data.periods.length === 0 ? (
              <p className="px-4 py-6 text-[13px] text-[#9CA3AF]">
                Nothing to show for this range.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-[13px]">
                  <thead className="bg-[#F9FAFB] text-[12px] text-[#6B7280]">
                    <tr>
                      <th className="px-4 py-2.5 font-medium">Month</th>
                      <th className="px-4 py-2.5 font-medium">Working hours</th>
                      <th className="px-4 py-2.5 font-medium">Break time</th>
                      <th className="px-4 py-2.5 font-medium">Sessions</th>
                      <th className="px-4 py-2.5 font-medium">
                        Days with attendance
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.periods.map((p) => (
                      <tr
                        key={p.periodStart}
                        className="border-t border-[#F3F4F6] text-[#374151]"
                      >
                        <td className="px-4 py-2.5 font-medium text-[#111827]">
                          {formatMonth(p.periodStart)}
                        </td>
                        <td className="px-4 py-2.5">
                          {formatHours(p.workedSeconds)}
                        </td>
                        <td className="px-4 py-2.5">
                          {formatHours(p.breakSeconds)}
                        </td>
                        <td className="px-4 py-2.5">{p.sessionCount}</td>
                        <td className="px-4 py-2.5">
                          {p.activeDays} of {p.daysIncluded} days
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          <p className="text-[11px] text-[#9CA3AF]">
            {formatDay(from)} to {formatDay(to)}, in {data.timezone}. Late
            arrivals and absences are not calculated.
          </p>
        </>
      )}
    </section>
  );
}
