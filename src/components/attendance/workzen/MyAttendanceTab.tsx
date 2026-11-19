"use client";

import { useMemo, useState } from "react";
import { useMyWorkzenAttendance } from "@/hooks/use-workzen-attendance";
import {
  currentMonthRange,
  formatClock,
  formatDate,
  formatHours,
  formatMonth,
  isValidRange,
  sessionState,
  toneClass,
} from "./helpers";
import { FIELD_CONTROL, FIELD_LABEL, FILTER_BAR } from "./styles";
import WorkzenEmptyState from "./WorkzenEmptyState";
import WorkzenNotice from "./WorkzenNotice";

const PAGE_SIZE = 20;

const STATUS_COPY: Record<string, { label: string; tone: string }> = {
  WORKING: { label: "Working", tone: "text-emerald-600" },
  ON_BREAK: { label: "On break", tone: "text-amber-600" },
  OFFLINE: { label: "Not checked in", tone: "text-gray-600" },
};

function StatCard({
  label,
  value,
  caption,
}: {
  label: string;
  value: string;
  caption?: string;
}) {
  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
      <p className="text-[12px] text-[#6B7280]">{label}</p>
      <p className="mt-1 text-[24px] font-semibold text-[#111827]">{value}</p>
      {caption && <p className="mt-1 text-[11px] text-[#9CA3AF]">{caption}</p>}
    </div>
  );
}

export default function MyAttendanceTab({ isOwner }: { isOwner: boolean }) {
  const defaults = useMemo(() => currentMonthRange(), []);
  const [from, setFrom] = useState(defaults.from);
  const [to, setTo] = useState(defaults.to);
  const [page, setPage] = useState(1);
  const valid = isValidRange(from, to);

  const query = useMyWorkzenAttendance(valid, {
    from,
    to,
    page,
    limit: PAGE_SIZE,
  });
  const data = query.data;

  return (
    <div className="space-y-4">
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
      </div>

      {!valid && (from || to) && (
        <p role="alert" className="text-sm text-red-600">
          Choose a range of up to 366 days, with the end date on or after the
          start date.
        </p>
      )}

      {valid && query.isLoading && (
        <div className="space-y-4">
          <div className="h-[120px] animate-pulse rounded-xl bg-gray-100" />
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-[88px] animate-pulse rounded-xl bg-gray-100"
              />
            ))}
          </div>
        </div>
      )}

      {valid && !!query.error && (
        <WorkzenNotice error={query.error} isOwner={isOwner} />
      )}

      {valid && data && !data.mapped && (
        <WorkzenEmptyState title="Your WorkZen employee mapping is pending">
          Attendance appears here after an Owner approves your employee mapping
          in WorkZen. Until then nothing is shown, so no hours are reported as
          zero.
        </WorkzenEmptyState>
      )}

      {valid && data && data.mapped && (
        <>
          <TodayCard today={data.today} timezone={data.timezone} />

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              label="Days with attendance"
              value={String(data.summary.totals.activeDays)}
              caption={`Of ${data.summary.periods.reduce((sum, p) => sum + p.daysIncluded, 0)} days in range`}
            />
            <StatCard
              label="Working hours"
              value={formatHours(data.summary.totals.workedSeconds)}
            />
            <StatCard
              label="Break time"
              value={formatHours(data.summary.totals.breakSeconds)}
            />
            <StatCard
              label="Sessions"
              value={String(data.summary.totals.sessionCount)}
            />
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-2">
            <StatCard
              label="Days with no check-in"
              value={String(
                Math.max(
                  0,
                  data.summary.periods.reduce(
                    (sum, p) => sum + p.daysIncluded,
                    0,
                  ) - data.summary.totals.activeDays,
                ),
              )}
              caption="Includes weekends and holidays. Not treated as absence."
            />
            <StatCard
              label="Late arrivals"
              value="—"
              caption="Not available: WorkZen has no shift start time"
            />
          </div>

          <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
            <div className="flex items-center justify-between border-b border-[#F3F4F6] px-4 py-3">
              <h3 className="text-[14px] font-semibold text-[#111827]">
                Monthly history
              </h3>
              <span className="text-[12px] text-[#6B7280]">
                Times in {data.timezone}
              </span>
            </div>
            {data.summary.periods.length === 0 ? (
              <p className="px-4 py-6 text-[13px] text-[#9CA3AF]">
                No months in this range.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-[13px]">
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
                    {data.summary.periods.map((period) => (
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
          </div>

          <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
            <div className="flex items-center justify-between border-b border-[#F3F4F6] px-4 py-3">
              <h3 className="text-[14px] font-semibold text-[#111827]">
                Check-in history
              </h3>
              <span className="text-[12px] text-[#6B7280]">
                {data.sessions.meta.total} sessions
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-[13px]">
                <thead className="bg-[#F9FAFB] text-[12px] text-[#6B7280]">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Date</th>
                    <th className="px-4 py-2.5 font-medium">Check-in</th>
                    <th className="px-4 py-2.5 font-medium">Check-out</th>
                    <th className="px-4 py-2.5 font-medium">Working hours</th>
                    <th className="px-4 py-2.5 font-medium">Breaks</th>
                    <th className="px-4 py-2.5 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.sessions.items.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-4 py-10 text-center text-[13px] text-[#6B7280]"
                      >
                        No check-ins recorded in WorkZen for this range.
                      </td>
                    </tr>
                  )}
                  {data.sessions.items.map((row) => {
                    const state = sessionState(row);
                    return (
                      <tr
                        key={row.sessionId}
                        className="border-t border-[#F3F4F6] text-[#374151]"
                      >
                        <td className="px-4 py-2.5 font-medium text-[#111827]">
                          {formatDate(row.startedAt, data.timezone)}
                        </td>
                        <td className="px-4 py-2.5">
                          {formatClock(row.startedAt, data.timezone)}
                        </td>
                        <td className="px-4 py-2.5">
                          {row.endedAt
                            ? formatClock(row.endedAt, data.timezone)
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
            {data.sessions.meta.totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-[#F3F4F6] px-4 py-3 text-[13px] text-[#6B7280]">
                <span>
                  Page {data.sessions.meta.page} of{" "}
                  {data.sessions.meta.totalPages}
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

function TodayCard({
  today,
  timezone,
}: {
  today: {
    status: string;
    session: {
      startedAt: string;
      endedAt: string | null;
      workingSeconds: number;
      breakSeconds: number;
    } | null;
  };
  timezone: string;
}) {
  const copy = STATUS_COPY[today.status] ?? {
    label: "Status unavailable",
    tone: "text-gray-500",
  };
  const session = today.session;
  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-[12px] font-medium text-[#6B7280]">Today</p>
        <p className={`text-[15px] font-semibold ${copy.tone}`}>{copy.label}</p>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-[#F3F4F6] pt-3 text-[13px] lg:grid-cols-4">
        <div>
          <p className="text-[#6B7280]">Check-in</p>
          <p className="font-medium text-[#111827]">
            {session ? formatClock(session.startedAt, timezone) : "—"}
          </p>
        </div>
        <div>
          <p className="text-[#6B7280]">Check-out</p>
          <p className="font-medium text-[#111827]">
            {session?.endedAt
              ? formatClock(session.endedAt, timezone)
              : session
                ? "Still working"
                : "—"}
          </p>
        </div>
        <div>
          <p className="text-[#6B7280]">Working hours</p>
          <p className="font-medium text-[#111827]">
            {session ? formatHours(session.workingSeconds) : "—"}
          </p>
        </div>
        <div>
          <p className="text-[#6B7280]">Break time</p>
          <p className="font-medium text-[#111827]">
            {session ? formatHours(session.breakSeconds) : "—"}
          </p>
        </div>
      </div>
    </div>
  );
}
