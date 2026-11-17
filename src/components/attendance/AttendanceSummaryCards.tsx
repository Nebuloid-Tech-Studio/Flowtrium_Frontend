import type { AttendanceSummary } from "@/types/attendance";
import { formatDuration } from "./AttendanceStatusCard";

export default function AttendanceSummaryCards({
  rows,
  loading,
  unavailable,
}: {
  rows: AttendanceSummary["employees"];
  loading: boolean;
  unavailable: boolean;
}) {
  const totals = rows.reduce(
    (a, row) => ({
      worked: a.worked + row.workedSeconds,
      breaks: a.breaks + row.breakSeconds,
      sessions: a.sessions + row.sessionCount,
    }),
    { worked: 0, breaks: 0, sessions: 0 },
  );
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {[
        ["Worked in date range", formatDuration(totals.worked)],
        ["Breaks in date range", formatDuration(totals.breaks)],
        ["Sessions overlapping range", String(totals.sessions)],
      ].map(([label, value]) => (
        <div
          key={label}
          className="rounded-xl border border-[#E5E7EB] bg-white p-5"
        >
          <p className="text-sm text-gray-500">{label}</p>
          <p className="mt-2 text-2xl font-semibold text-[#111827]">
            {loading ? "…" : unavailable ? "—" : value}
          </p>
        </div>
      ))}
    </div>
  );
}
