"use client";

import { Download } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import Button from "@/components/ui/Button";
import {
  useOrgWorkzenEmployees,
  useOrgWorkzenSummary,
} from "@/hooks/use-workzen-attendance";
import DateTimeFilter from "./DateTimeFilter";
import {
  defaultDateFilter,
  resolveDateFilter,
  type DateFilter,
} from "./dateFilter";
import {
  downloadCsv,
  formatDateRange,
  formatDay,
  formatHours,
  formatMonth,
  groupPeriodsByWeek,
  todayInput,
} from "./helpers";
import { FIELD_CONTROL, FIELD_LABEL, FILTER_BAR } from "./styles";
import WorkzenNotice from "./WorkzenNotice";

type Period = "daily" | "weekly" | "monthly";

/**
 * Owner-only attendance section on the Team Attendance Reports page. Totals per period, not the session table.
 *
 * The filter is the same one My Attendance uses (Date / time presets, Reset to All time) and so is the grouping.
 * The chosen preset is turned into the From and Through dates the API already takes. WorkZen's summary only has
 * daily and monthly periods, so Weekly regroups the real daily periods on the client (the same helper My Attendance
 * uses). Times of day are not offered: a totals-only report has nothing they could narrow.
 */
export default function AttendanceReportPanel() {
  const [dateFilter, setDateFilter] = useState<DateFilter>(() => defaultDateFilter(todayInput()));
  const [period, setPeriod] = useState<Period>("daily");
  const [employeeId, setEmployeeId] = useState("");

  const resolved = resolveDateFilter(dateFilter);
  const range = resolved.ok ? resolved : null;

  // Weekly is grouped on the client from daily periods, so the server is asked for daily unless Monthly is chosen.
  const serverPeriod: "daily" | "monthly" = period === "monthly" ? "monthly" : "daily";

  const employees = useOrgWorkzenEmployees(true);
  const summary = useOrgWorkzenSummary(!!range, {
    from: range?.from ?? "",
    to: range?.to ?? "",
    period: serverPeriod,
    externalEmployeeId: employeeId || undefined,
  });
  const data = summary.data;

  const periods = data ? (period === "weekly" ? groupPeriodsByWeek(data.periods) : data.periods) : [];
  const periodHeading = period === "monthly" ? "Month" : period === "weekly" ? "Week" : "Date";

  const exportCsv = () => {
    if (!data || !range) return;
    downloadCsv(`workzen-attendance-report-${range.from}-to-${range.to}.csv`, [
      [
        periodHeading,
        "Working hours (seconds)",
        "Break time (seconds)",
        "Sessions",
        "Days with attendance",
        "Days in period",
      ],
      ...periods.map((p) => [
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
        <Button variant="outline" onClick={exportCsv} disabled={!data || !range}>
          <Download className="mr-2 h-4 w-4" />
          Export CSV
        </Button>
      </div>

      {/* The My Attendance filter bar: Date / time, Reset to All time, Group totals by, then Employee. */}
      <div className={FILTER_BAR}>
        <DateTimeFilter value={dateFilter} onChange={setDateFilter} includeTimes={false} />
        <label className={FIELD_LABEL}>
          Group totals by
          <select
            value={period}
            onChange={(event) => setPeriod(event.target.value as Period)}
            className={FIELD_CONTROL}
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>
        </label>
        <label className={`${FIELD_LABEL} w-[200px] max-w-full`}>
          Employee
          <select
            value={employeeId}
            onChange={(event) => setEmployeeId(event.target.value)}
            disabled={!employees.isSuccess}
            className={FIELD_CONTROL}
          >
            <option value="">All Employees</option>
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

      {!range && resolved.ok === false && (
        <p role="alert" className="text-sm text-red-600">
          {resolved.message}
        </p>
      )}

      {range && dateFilter.preset === "all" && (
        <p className="text-[12px] text-[#6B7280]">
          All time covers the last 366 days, the most WorkZen returns for one request.
        </p>
      )}

      {range && summary.isLoading && (
        <div className="h-[200px] animate-pulse rounded-xl bg-gray-100" />
      )}
      {range && !!summary.error && (
        <WorkzenNotice error={summary.error} isOwner />
      )}

      {range && data && (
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
            {periods.length === 0 ? (
              <p className="px-4 py-6 text-[13px] text-[#9CA3AF]">
                Nothing to show for this range.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-[13px]">
                  <thead className="bg-[#F9FAFB] text-[12px] text-[#6B7280]">
                    <tr>
                      <th className="px-4 py-2.5 font-medium">{periodHeading}</th>
                      <th className="px-4 py-2.5 font-medium">Working hours</th>
                      <th className="px-4 py-2.5 font-medium">Break time</th>
                      <th className="px-4 py-2.5 font-medium">Sessions</th>
                      <th className="px-4 py-2.5 font-medium">
                        Days with attendance
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {periods.map((p) => (
                      <tr
                        key={p.periodStart}
                        className="border-t border-[#F3F4F6] text-[#374151]"
                      >
                        <td className="px-4 py-2.5 font-medium text-[#111827]">
                          {period === "monthly"
                            ? formatMonth(p.periodStart)
                            : formatDateRange(p.periodStart, p.periodEnd)}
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
            {formatDay(range.from)} to {formatDay(range.to)}, in {data.timezone}. Late
            arrivals and absences are not calculated.
          </p>
        </>
      )}
    </section>
  );
}
