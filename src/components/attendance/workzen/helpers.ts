import type { WorkzenSession, WorkzenSummaryPeriod } from "@/types/workzen-attendance";

/** YYYY-MM-DD for a Date, in the browser's local calendar. */
export function dateInput(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

/** Current calendar month, from the 1st through today. */
export function currentMonthRange(): { from: string; to: string } {
  const now = new Date();
  return {
    from: dateInput(new Date(now.getFullYear(), now.getMonth(), 1)),
    to: dateInput(now),
  };
}

export function todayInput(): string {
  return dateInput(new Date());
}

/** True when from/to are a valid range the server accepts (at most 366 days, inclusive). */
export function isValidRange(from: string, to: string): boolean {
  if (!from || !to) return false;
  const start = Date.parse(`${from}T00:00:00Z`);
  const end = Date.parse(`${to}T00:00:00Z`);
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return false;
  return (end - start) / 86_400_000 + 1 <= 366;
}

function safeZone(timezone: string | undefined): string | undefined {
  if (!timezone) return undefined;
  try {
    new Intl.DateTimeFormat(undefined, { timeZone: timezone });
    return timezone;
  } catch {
    return undefined;
  }
}

/** Clock time in WorkZen's organization timezone, or a dash when there is no timestamp. */
export function formatClock(
  iso: string | null | undefined,
  timezone?: string,
): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: safeZone(timezone),
  });
}

/** Calendar date ("Oct 28, 2026") for an instant, in the organization timezone. */
export function formatDate(
  iso: string | null | undefined,
  timezone?: string,
): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: safeZone(timezone),
  });
}

/** "YYYY-MM-DD" for a period boundary returned by WorkZen, shown as "Oct 28, 2026". */
export function formatDay(value: string): string {
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatMonth(value: string): string {
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, { month: "long", year: "numeric" });
}

/** "Oct 1 – Oct 7, 2026" for a week's boundaries, or just one date when they're the same day. */
export function formatDateRange(start: string, end: string): string {
  if (start === end) return formatDay(start);
  return `${formatDay(start)} – ${formatDay(end)}`;
}

/** Monday of the ISO week containing this YYYY-MM-DD date, as YYYY-MM-DD. */
function isoWeekStart(value: string): string {
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  const day = date.getDay();
  const diff = day === 0 ? -6 : 1 - day; // shift Sunday (0) back to the preceding Monday
  date.setDate(date.getDate() + diff);
  return dateInput(date);
}

function addDays(value: string, days: number): string {
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  date.setDate(date.getDate() + days);
  return dateInput(date);
}

/**
 * Groups WorkZen's own daily periods into calendar weeks (Monday–Sunday). WorkZen's integration API
 * has no weekly period, so this regroups the real daily totals it returns rather than requesting
 * something that doesn't exist. Every number here is a sum of values WorkZen already reported.
 */
export function groupPeriodsByWeek(
  dailyPeriods: WorkzenSummaryPeriod[],
): WorkzenSummaryPeriod[] {
  const weeks = new Map<string, WorkzenSummaryPeriod>();
  for (const day of [...dailyPeriods].sort((a, b) =>
    a.periodStart.localeCompare(b.periodStart),
  )) {
    const weekStart = isoWeekStart(day.periodStart);
    const existing = weeks.get(weekStart);
    if (!existing) {
      weeks.set(weekStart, {
        periodStart: weekStart,
        periodEnd: addDays(weekStart, 6),
        workedSeconds: day.workedSeconds,
        breakSeconds: day.breakSeconds,
        sessionCount: day.sessionCount,
        activeDays: day.activeDays,
        daysIncluded: day.daysIncluded,
        firstStartedAt: day.firstStartedAt,
        lastEndedAt: day.lastEndedAt,
      });
      continue;
    }
    existing.workedSeconds += day.workedSeconds;
    existing.breakSeconds += day.breakSeconds;
    existing.sessionCount += day.sessionCount;
    existing.activeDays += day.activeDays;
    existing.daysIncluded += day.daysIncluded;
    if (
      day.firstStartedAt &&
      (!existing.firstStartedAt ||
        Date.parse(day.firstStartedAt) < Date.parse(existing.firstStartedAt))
    ) {
      existing.firstStartedAt = day.firstStartedAt;
    }
    if (
      day.lastEndedAt &&
      (!existing.lastEndedAt ||
        Date.parse(day.lastEndedAt) > Date.parse(existing.lastEndedAt))
    ) {
      existing.lastEndedAt = day.lastEndedAt;
    }
  }
  return [...weeks.values()].sort((a, b) =>
    a.periodStart.localeCompare(b.periodStart),
  );
}

/** Seconds as "7h 30m". Null (no data) is a dash, never "0h". */
export function formatHours(seconds: number | null | undefined): string {
  if (seconds === null || seconds === undefined || !Number.isFinite(seconds))
    return "—";
  const total = Math.max(0, Math.round(seconds / 60));
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return `${hours}h ${String(minutes).padStart(2, "0")}m`;
}

export function sessionState(session: WorkzenSession): {
  label: string;
  tone: "working" | "break" | "done";
} {
  if (session.endedAt) return { label: "Checked out", tone: "done" };
  // WorkZen says the device has stopped reporting: the row is still open, but the person is not working.
  if (session.heartbeatFresh === false) return { label: "Session stale", tone: "done" };
  if (session.status === "ON_BREAK" || session.activeBreak)
    return { label: "On break", tone: "break" };
  return { label: "Working", tone: "working" };
}

export function employeeName(session: WorkzenSession): string {
  return (
    session.employee?.name || session.employee?.email || "Unnamed employee"
  );
}

const TONE_CLASS: Record<"working" | "break" | "done", string> = {
  working: "bg-emerald-50 text-emerald-700",
  break: "bg-amber-50 text-amber-700",
  done: "bg-gray-100 text-gray-600",
};

export function toneClass(tone: "working" | "break" | "done"): string {
  return TONE_CLASS[tone];
}

/** Writes rows to a CSV file. Cells are quoted, and a leading formula character is neutralised. */
export function downloadCsv(
  filename: string,
  rows: Array<Array<string | number | null | undefined>>,
): void {
  const csvCell = (value: string | number | null | undefined) => {
    let text = value === null || value === undefined ? "" : String(value);
    if (/^[=+\-@]/.test(text)) text = `'${text}`;
    return `"${text.replace(/"/g, '""')}"`;
  };
  const body = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
  // ﻿ is a byte-order mark, so spreadsheet apps read the UTF-8 text correctly.
  const blob = new Blob([`﻿${body}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
