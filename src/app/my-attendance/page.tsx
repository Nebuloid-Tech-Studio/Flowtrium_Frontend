"use client";

import { Clock, Coffee, ListChecks, LogIn } from "lucide-react";
import { Fragment, useState } from "react";
import DateTimeFilter from "@/components/attendance/workzen/DateTimeFilter";
import {
  defaultDateFilter,
  resolveDateFilter,
  startedWithin,
  type DateFilter,
} from "@/components/attendance/workzen/dateFilter";
import {
  FIELD_CONTROL,
  FIELD_LABEL,
  FILTER_BAR,
} from "@/components/attendance/workzen/styles";
import WorkzenEmptyState from "@/components/attendance/workzen/WorkzenEmptyState";
import WorkzenNotice from "@/components/attendance/workzen/WorkzenNotice";
import {
  formatClock,
  formatDate,
  formatDateRange,
  formatHours,
  formatMonth,
  groupPeriodsByWeek,
  sessionState,
  todayInput,
  toneClass,
} from "@/components/attendance/workzen/helpers";
import PageHeader from "@/components/navigation/PageHeader";
import { useMyWorkzenAttendance } from "@/hooks/use-workzen-attendance";

const PAGE_SIZE = 20;
type Period = "daily" | "weekly" | "monthly";

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
      <div className="flex items-center gap-2 text-[12px] text-[#6B7280]">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </div>
      <p className="mt-1.5 text-[22px] font-semibold text-[#111827]">{value}</p>
      {hint && <p className="mt-1 text-[11px] text-[#9CA3AF]">{hint}</p>}
    </div>
  );
}

/**
 * Personal attendance for any role, backed by Flowtrium's existing WorkZen personal attendance
 * endpoint (/organization/workzen/me/attendance). The date range is sent to WorkZen, so totals and the
 * session list are filtered by the server. Start and end times can only narrow the sessions on the page
 * that is loaded, because WorkZen filters by date only.
 */
export default function MyAttendancePage() {
  const [dateFilter, setDateFilter] = useState<DateFilter>(() => defaultDateFilter(todayInput()));
  const [period, setPeriod] = useState<Period>("daily");
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState<string | null>(null);

  const resolved = resolveDateFilter(dateFilter);
  const range = resolved.ok ? resolved : null;

  function updateFilter(next: DateFilter) {
    setDateFilter(next);
    setPage(1);
  }

  // Weekly is grouped on the client from daily periods, so the server is always asked for daily
  // when weekly is selected.
  const serverPeriod: "daily" | "monthly" = period === "monthly" ? "monthly" : "daily";

  const query = useMyWorkzenAttendance(!!range, {
    from: range?.from ?? "",
    to: range?.to ?? "",
    page,
    limit: PAGE_SIZE,
    period: serverPeriod,
  });
  const data = query.data;
  const timed = range?.timed ?? null;

  const sessions =
    data?.mapped && range && timed
      ? data.sessions.items.filter((session) =>
          startedWithin(session.startedAt, timed, range.from, range.to),
        )
      : (data?.mapped ? data.sessions.items : []);

  const displayPeriods =
    data?.mapped && period === "weekly"
      ? groupPeriodsByWeek(data.summary.periods)
      : (data?.mapped ? data.summary.periods : []);

  return (
    <div className="space-y-4">
      <PageHeader
        title="My Attendance"
        subtitle="Your check-ins, check-outs and hours recorded in WorkZen."
      />

      <div className={FILTER_BAR}>
        <DateTimeFilter value={dateFilter} onChange={updateFilter} />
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

      {range && query.isLoading && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-[84px] animate-pulse rounded-xl bg-gray-100" />
            ))}
          </div>
          <div className="h-[160px] animate-pulse rounded-xl bg-gray-100" />
        </div>
      )}

      {range && !!query.error && <WorkzenNotice error={query.error} isOwner={false} />}

      {range && data && !data.mapped && (
        <WorkzenEmptyState title="Your Flowtrium account is not linked to a WorkZen employee">
          WorkZen has no approved employee record for your account yet, so no
          attendance is shown and no hours are reported as zero. An Owner must
          submit the employee link and approve it in WorkZen.
        </WorkzenEmptyState>
      )}

      {range && data && data.mapped && (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              icon={Clock}
              label="Worked"
              value={formatHours(data.summary.totals.workedSeconds)}
              hint={`${data.summary.totals.activeDays} active days`}
            />
            <StatCard
              icon={Coffee}
              label="Breaks"
              value={formatHours(data.summary.totals.breakSeconds)}
              hint="Merged break time in this range"
            />
            <StatCard
              icon={ListChecks}
              label="Sessions"
              value={String(data.summary.totals.sessionCount)}
              hint="Distinct sessions, not double-counted"
            />
            <StatCard
              icon={LogIn}
              label="First start"
              value={
                data.summary.periods[0]?.firstStartedAt
                  ? formatClock(data.summary.periods[0].firstStartedAt, data.timezone)
                  : "—"
              }
              hint={
                data.summary.periods.at(-1)?.lastEndedAt
                  ? `Last ended ${formatDate(data.summary.periods.at(-1)?.lastEndedAt, data.timezone)}`
                  : "No sessions in this range"
              }
            />
          </div>

          <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
            <div className="flex items-center justify-between border-b border-[#F3F4F6] px-4 py-3">
              <h3 className="text-[14px] font-semibold text-[#111827]">
                {period === "daily" ? "Daily" : period === "weekly" ? "Weekly" : "Monthly"} totals
              </h3>
              <span className="text-[12px] text-[#6B7280]">Times in {data.timezone}</span>
            </div>
            {displayPeriods.length === 0 ? (
              <p className="px-4 py-6 text-[13px] text-[#9CA3AF]">
                No {period} totals in this range.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-[13px]">
                  <thead className="bg-[#F9FAFB] text-[12px] text-[#6B7280]">
                    <tr>
                      <th className="px-4 py-2.5 font-medium">
                        {period === "monthly" ? "Month" : period === "weekly" ? "Week" : "Date"}
                      </th>
                      <th className="px-4 py-2.5 font-medium">Worked</th>
                      <th className="px-4 py-2.5 font-medium">Breaks</th>
                      <th className="px-4 py-2.5 font-medium">Sessions</th>
                      <th className="px-4 py-2.5 font-medium">First start</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayPeriods.map((row) => (
                      <tr
                        key={row.periodStart}
                        className="border-t border-[#F3F4F6] text-[#374151]"
                      >
                        <td className="px-4 py-2.5 font-medium text-[#111827]">
                          {period === "monthly"
                            ? formatMonth(row.periodStart)
                            : formatDateRange(row.periodStart, row.periodEnd)}
                        </td>
                        <td className="px-4 py-2.5">{formatHours(row.workedSeconds)}</td>
                        <td className="px-4 py-2.5">{formatHours(row.breakSeconds)}</td>
                        <td className="px-4 py-2.5">{row.sessionCount}</td>
                        <td className="px-4 py-2.5">
                          {formatClock(row.firstStartedAt, data.timezone)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
            <div className="flex items-center justify-between border-b border-[#F3F4F6] px-4 py-3">
              <h3 className="text-[14px] font-semibold text-[#111827]">Session history</h3>
              <span className="text-[12px] text-[#6B7280]">
                {timed
                  ? `${sessions.length} shown on this page · ${data.sessions.meta.total} in range`
                  : `${data.sessions.meta.total} sessions`}
              </span>
            </div>
            {timed && (
              <p className="border-b border-[#F3F4F6] px-4 py-2 text-[11px] text-[#9CA3AF]">
                The start and end times narrow the sessions on this page only. Totals above cover the whole date range.
              </p>
            )}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-[13px]">
                <thead className="bg-[#F9FAFB] text-[12px] text-[#6B7280]">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Date</th>
                    <th className="px-4 py-2.5 font-medium">Check-in</th>
                    <th className="px-4 py-2.5 font-medium">Check-out</th>
                    <th className="px-4 py-2.5 font-medium">Worked</th>
                    <th className="px-4 py-2.5 font-medium">Status</th>
                    <th className="px-4 py-2.5 font-medium" />
                  </tr>
                </thead>
                <tbody>
                  {sessions.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-4 py-10 text-center text-[13px] text-[#6B7280]"
                      >
                        {!timed && dateFilter.preset === "today"
                          ? "No check-ins recorded in WorkZen for today."
                          : !timed && dateFilter.preset === "all"
                            ? "No check-ins recorded in WorkZen in the last 366 days."
                            : "No attendance matches this filter."}
                        {(timed || (dateFilter.preset !== "today" && dateFilter.preset !== "all")) && (
                          <button
                            type="button"
                            onClick={() => updateFilter({ ...dateFilter, preset: "all", startTime: "", endTime: "" })}
                            className="ml-2 font-medium text-[#4F46E5] hover:underline"
                          >
                            Reset to All time
                          </button>
                        )}
                      </td>
                    </tr>
                  )}
                  {sessions.map((row) => {
                    const state = sessionState(row);
                    const isOpen = expanded === row.sessionId;
                    const canExpand = row.breaks.length > 0;
                    return (
                      <Fragment key={row.sessionId}>
                        <tr
                          className={`border-t border-[#F3F4F6] text-[#374151] ${canExpand ? "cursor-pointer hover:bg-[#F9FAFB]" : ""}`}
                          onClick={() =>
                            canExpand &&
                            setExpanded(isOpen ? null : row.sessionId)
                          }
                        >
                          <td className="px-4 py-2.5 font-medium text-[#111827]">
                            {formatDate(row.startedAt, data.timezone)}
                          </td>
                          <td className="px-4 py-2.5">
                            {formatClock(row.startedAt, data.timezone)}
                          </td>
                          <td className="px-4 py-2.5">
                            {row.endedAt ? formatClock(row.endedAt, data.timezone) : "—"}
                          </td>
                          <td className="px-4 py-2.5">{formatHours(row.workingSeconds)}</td>
                          <td className="px-4 py-2.5">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[12px] ${toneClass(state.tone)}`}
                            >
                              {state.label}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 text-right text-[12px] text-[#9CA3AF]">
                            {canExpand ? (isOpen ? "Hide breaks ▲" : "Breaks ▾") : ""}
                          </td>
                        </tr>
                        {isOpen && canExpand && (
                          <tr className="bg-[#F9FAFB]">
                            <td colSpan={6} className="px-4 py-3">
                              <table className="w-full text-left text-[12px]">
                                <thead className="text-[#6B7280]">
                                  <tr>
                                    <th className="pb-1.5 pr-4 font-medium">Break start</th>
                                    <th className="pb-1.5 pr-4 font-medium">Break end</th>
                                    <th className="pb-1.5 font-medium">Duration</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {row.breaks.map((brk) => (
                                    <tr key={brk.id} className="text-[#374151]">
                                      <td className="py-1 pr-4">
                                        {formatClock(brk.startedAt, data.timezone)}
                                      </td>
                                      <td className="py-1 pr-4">
                                        {brk.endedAt
                                          ? formatClock(brk.endedAt, data.timezone)
                                          : "Still on break"}
                                      </td>
                                      <td className="py-1">{formatHours(brk.durationSeconds)}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {data.sessions.meta.totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-[#F3F4F6] px-4 py-3 text-[13px] text-[#6B7280]">
                <span>
                  Page {data.sessions.meta.page} of {data.sessions.meta.totalPages}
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
                    disabled={page >= data.sessions.meta.totalPages}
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
