"use client";

import { Download } from "lucide-react";
import { useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import {
  useOrgWorkzenEmployees,
  useOrgWorkzenSessions,
  useOrgWorkzenSummary,
} from "@/hooks/use-workzen-attendance";
import type { WorkzenSession } from "@/types/workzen-attendance";
import {
  currentMonthRange,
  downloadCsv,
  employeeName,
  formatClock,
  formatDate,
  formatDay,
  formatHours,
  formatMonth,
  isValidRange,
  sessionState,
  todayInput,
  toneClass,
} from "./helpers";
import { FIELD_CONTROL, FIELD_LABEL, FILTER_BAR } from "./styles";
import WorkzenNotice from "./WorkzenNotice";

const PAGE_SIZE = 20;
const TODAY_SESSION_LIMIT = 100;

type StatusFilter = "all" | "working" | "on_break" | "done";

function StatCard({
  label,
  value,
  caption,
  tone,
}: {
  label: string;
  value: string;
  caption?: string;
  tone?: string;
}) {
  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
      <p className="text-[12px] text-[#6B7280]">{label}</p>
      <p
        className="mt-1 text-[24px] font-semibold"
        style={{ color: tone ?? "#111827" }}
      >
        {value}
      </p>
      {caption && <p className="mt-1 text-[11px] text-[#9CA3AF]">{caption}</p>}
    </div>
  );
}

function StatSkeleton() {
  return <div className="h-[88px] animate-pulse rounded-xl bg-gray-100" />;
}

export default function OrgAttendanceTab() {
  const defaults = useMemo(() => currentMonthRange(), []);
  const [from, setFrom] = useState(defaults.from);
  const [to, setTo] = useState(defaults.to);
  const [employeeId, setEmployeeId] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);

  const valid = isValidRange(from, to);
  const today = todayInput();
  const employeeParam = employeeId || undefined;

  const employees = useOrgWorkzenEmployees(true);
  const todaySummary = useOrgWorkzenSummary(true, {
    from: today,
    to: today,
    period: "daily",
  });
  const todaySessions = useOrgWorkzenSessions(true, {
    from: today,
    to: today,
    page: 1,
    limit: TODAY_SESSION_LIMIT,
  });
  const sessions = useOrgWorkzenSessions(valid, {
    from,
    to,
    page,
    limit: PAGE_SIZE,
    externalEmployeeId: employeeParam,
  });
  const monthly = useOrgWorkzenSummary(valid, {
    from,
    to,
    period: "monthly",
    externalEmployeeId: employeeParam,
  });

  const timezone = sessions.data?.timezone;
  const pageRows = sessions.data?.items ?? [];
  const meta = sessions.data?.meta;

  const visibleRows = pageRows.filter((row) => {
    if (
      search.trim() &&
      !employeeName(row).toLowerCase().includes(search.trim().toLowerCase())
    )
      return false;
    if (status === "all") return true;
    const tone = sessionState(row).tone;
    if (status === "working") return tone === "working";
    if (status === "on_break") return tone === "break";
    return tone === "done";
  });

  // Present today = distinct mapped employees with at least one session today.
  const todayItems = todaySessions.data?.items ?? [];
  const todayTruncated =
    (todaySessions.data?.meta.total ?? 0) > todayItems.length;
  const presentToday = new Set(todayItems.map((row) => row.externalEmployeeId))
    .size;
  const mappedTotal = todaySummary.data?.mappedEmployeeCount;
  const totalKnown = typeof mappedTotal === "number";
  const countsKnown =
    typeof mappedTotal === "number" &&
    todaySessions.isSuccess &&
    !todayTruncated;
  const notCheckedIn =
    typeof mappedTotal === "number" && countsKnown
      ? Math.max(0, mappedTotal - presentToday)
      : null;
  const percentage =
    typeof mappedTotal === "number" && countsKnown && mappedTotal > 0
      ? Math.round((presentToday / mappedTotal) * 100)
      : null;

  const firstError = sessions.error ?? monthly.error;
  const todayError = todaySummary.error ?? todaySessions.error;

  const exportCsv = () => {
    downloadCsv(`workzen-attendance-${from}-to-${to}-page-${page}.csv`, [
      [
        "Employee",
        "Date",
        "Check-in",
        "Check-out",
        "Working hours",
        "Break time",
        "Status",
        "Source",
      ],
      ...visibleRows.map((row) => [
        employeeName(row),
        formatDate(row.startedAt, timezone),
        formatClock(row.startedAt, timezone),
        row.endedAt ? formatClock(row.endedAt, timezone) : "",
        formatHours(row.workingSeconds),
        formatHours(row.breakSeconds),
        sessionState(row).label,
        row.source,
      ]),
    ]);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {todaySummary.isLoading || todaySessions.isLoading ? (
          [0, 1, 2, 3, 4].map((i) => <StatSkeleton key={i} />)
        ) : todayError && !totalKnown ? (
          <div className="col-span-2 lg:col-span-5">
            <WorkzenNotice error={todayError} isOwner />
          </div>
        ) : (
          <>
            <StatCard
              label="Mapped employees"
              value={totalKnown ? String(mappedTotal) : "—"}
              caption="Only employees linked in WorkZen"
            />
            <StatCard
              label="Present today"
              value={todaySessions.isSuccess ? String(presentToday) : "—"}
              caption={
                todayTruncated
                  ? `Based on the first ${TODAY_SESSION_LIMIT} sessions`
                  : "Checked in at least once"
              }
              tone="#16A34A"
            />
            <StatCard
              label="No check-in yet"
              value={notCheckedIn === null ? "—" : String(notCheckedIn)}
              caption="No record yet. Not confirmed absent."
              tone={notCheckedIn ? "#B45309" : undefined}
            />
            <StatCard
              label="Late today"
              value="—"
              caption="Not available: WorkZen has no shift start time"
            />
            <StatCard
              label="Attendance today"
              value={percentage === null ? "—" : `${percentage}%`}
              caption="Present ÷ mapped employees"
              tone="#5665F8"
            />
          </>
        )}
      </div>

      <div className={FILTER_BAR}>
        <label className={FIELD_LABEL}>
          From
          <input
            type="date"
            value={from}
            onChange={(event) => {
              setFrom(event.target.value);
              setPage(1);
            }}
            className={FIELD_CONTROL}
          />
        </label>
        <label className={FIELD_LABEL}>
          Through
          <input
            type="date"
            value={to}
            onChange={(event) => {
              setTo(event.target.value);
              setPage(1);
            }}
            className={FIELD_CONTROL}
          />
        </label>
        <label className={FIELD_LABEL}>
          Employee
          <select
            value={employeeId}
            onChange={(event) => {
              setEmployeeId(event.target.value);
              setPage(1);
            }}
            disabled={!employees.isSuccess}
            className={`${FIELD_CONTROL} min-w-[180px]`}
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
        <label className={FIELD_LABEL}>
          Search this page
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Name"
            className={`${FIELD_CONTROL} w-44`}
          />
        </label>
        <label className={FIELD_LABEL}>
          Status
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as StatusFilter)}
            className={FIELD_CONTROL}
          >
            <option value="all">All</option>
            <option value="working">Working</option>
            <option value="on_break">On break</option>
            <option value="done">Checked out</option>
          </select>
        </label>
        <div className="ml-auto">
          <Button
            variant="outline"
            onClick={exportCsv}
            disabled={visibleRows.length === 0}
          >
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
        </div>
      </div>

      {!valid && (from || to) && (
        <p role="alert" className="text-sm text-red-600">
          Choose a range of up to 366 days, with the end date on or after the
          start date.
        </p>
      )}

      {valid && !!firstError && <WorkzenNotice error={firstError} isOwner />}

      {valid && !firstError && (
        <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-[13px]">
              <thead className="bg-[#F9FAFB] text-[12px] text-[#6B7280]">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Employee</th>
                  <th className="px-4 py-2.5 font-medium">Date</th>
                  <th className="px-4 py-2.5 font-medium">Check-in</th>
                  <th className="px-4 py-2.5 font-medium">Check-out</th>
                  <th className="px-4 py-2.5 font-medium">Working hours</th>
                  <th className="px-4 py-2.5 font-medium">Breaks</th>
                  <th className="px-4 py-2.5 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {sessions.isLoading &&
                  [0, 1, 2, 3].map((i) => (
                    <tr key={i} className="border-t border-[#F3F4F6]">
                      <td colSpan={7} className="px-4 py-3">
                        <div className="h-4 animate-pulse rounded bg-gray-100" />
                      </td>
                    </tr>
                  ))}
                {!sessions.isLoading && visibleRows.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-10 text-center text-[13px] text-[#6B7280]"
                    >
                      {pageRows.length === 0
                        ? "No attendance was recorded in WorkZen for this range."
                        : "No rows on this page match the filters."}
                    </td>
                  </tr>
                )}
                {!sessions.isLoading &&
                  visibleRows.map((row: WorkzenSession) => {
                    const state = sessionState(row);
                    return (
                      <tr
                        key={row.sessionId}
                        className="border-t border-[#F3F4F6] text-[#374151]"
                      >
                        <td className="px-4 py-2.5 font-medium text-[#111827]">
                          {employeeName(row)}
                        </td>
                        <td className="px-4 py-2.5">
                          {formatDate(row.startedAt, timezone)}
                        </td>
                        <td className="px-4 py-2.5">
                          {formatClock(row.startedAt, timezone)}
                        </td>
                        <td className="px-4 py-2.5">
                          {row.endedAt
                            ? formatClock(row.endedAt, timezone)
                            : "—"}
                        </td>
                        <td className="px-4 py-2.5">
                          {formatHours(row.workingSeconds)}
                        </td>
                        <td className="px-4 py-2.5">
                          {formatHours(row.breakSeconds)}
                        </td>
                        <td className="px-4 py-2.5">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[12px] ${toneClass(state.tone)}`}
                          >
                            {state.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
          {meta && meta.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-[#F3F4F6] px-4 py-3 text-[13px] text-[#6B7280]">
              <span>
                Page {meta.page} of {meta.totalPages} · {meta.total} sessions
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
                  disabled={page >= meta.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-lg border px-3 py-1.5 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {valid && monthly.data && (
        <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
          <div className="flex items-center justify-between border-b border-[#F3F4F6] px-4 py-3">
            <h3 className="text-[14px] font-semibold text-[#111827]">
              Monthly summary
            </h3>
            <span className="text-[12px] text-[#6B7280]">
              Total {formatHours(monthly.data.totals.workedSeconds)} worked ·{" "}
              {monthly.data.totals.sessionCount} sessions
            </span>
          </div>
          {monthly.data.periods.length === 0 ? (
            <p className="px-4 py-6 text-[13px] text-[#9CA3AF]">
              No months in this range.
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
                  {monthly.data.periods.map((period) => (
                    <tr
                      key={period.periodStart}
                      className="border-t border-[#F3F4F6] text-[#374151]"
                    >
                      <td className="px-4 py-2.5 font-medium text-[#111827]">
                        {formatMonth(period.periodStart)}
                      </td>
                      <td className="px-4 py-2.5">
                        {formatHours(period.workedSeconds)}
                      </td>
                      <td className="px-4 py-2.5">
                        {formatHours(period.breakSeconds)}
                      </td>
                      <td className="px-4 py-2.5">{period.sessionCount}</td>
                      <td className="px-4 py-2.5">
                        {period.activeDays} of {period.daysIncluded} days
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="border-t border-[#F3F4F6] px-4 py-2 text-[11px] text-[#9CA3AF]">
            Range {formatDay(from)} to {formatDay(to)}. Times are in{" "}
            {monthly.data.timezone}. Late arrivals and absences are not
            calculated: WorkZen does not provide working schedules.
          </p>
        </div>
      )}
    </div>
  );
}
