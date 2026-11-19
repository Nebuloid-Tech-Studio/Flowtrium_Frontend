import { dateInput, isValidRange, todayInput } from "./helpers";

export type DatePreset = "today" | "yesterday" | "day" | "range" | "all";

export interface DateFilter {
  preset: DatePreset;
  day: string;
  from: string;
  to: string;
  startTime: string;
  endTime: string;
}

export interface TimeWindow {
  start: string;
  end: string;
}

export type ResolvedDateFilter =
  | { ok: true; from: string; to: string; timed: TimeWindow | null }
  | { ok: false; message: string };

/** Starts on today, the default, with the day and range fields prefilled so switching presets has values. */
export function defaultDateFilter(today: string): DateFilter {
  return { preset: "today", day: today, from: today, to: today, startTime: "", endTime: "" };
}

function shiftDays(value: string, days: number): string {
  const date = new Date(`${value}T00:00:00`);
  date.setDate(date.getDate() + days);
  return dateInput(date);
}

/**
 * Turns the chosen preset into the date range sent to WorkZen. All time is the last 366 days, the most a
 * single WorkZen request can cover. Times are returned separately because WorkZen filters by date only.
 */
export function resolveDateFilter(filter: DateFilter, today: string = todayInput()): ResolvedDateFilter {
  switch (filter.preset) {
    case "today":
      return { ok: true, from: today, to: today, timed: null };
    case "yesterday": {
      const yesterday = shiftDays(today, -1);
      return { ok: true, from: yesterday, to: yesterday, timed: null };
    }
    case "day":
      if (!filter.day) return { ok: false, message: "Choose a day." };
      return { ok: true, from: filter.day, to: filter.day, timed: null };
    case "all":
      return { ok: true, from: shiftDays(today, -365), to: today, timed: null };
    case "range": {
      if (!filter.from || !filter.to) {
        return { ok: false, message: "Choose both a start and an end date." };
      }
      if (filter.to < filter.from) {
        return { ok: false, message: "The end date can't be before the start date." };
      }
      if (!isValidRange(filter.from, filter.to)) {
        return { ok: false, message: "Choose a range of up to 366 days." };
      }
      const timed =
        filter.startTime || filter.endTime
          ? { start: filter.startTime || "00:00", end: filter.endTime || "23:59" }
          : null;
      if (timed && filter.from === filter.to && timed.end < timed.start) {
        return { ok: false, message: "The end time can't be before the start time." };
      }
      return { ok: true, from: filter.from, to: filter.to, timed };
    }
  }
}

/** Whether a session started inside the chosen times, in the browser's local time. */
export function startedWithin(startedAt: string, timed: TimeWindow, from: string, to: string): boolean {
  const started = new Date(startedAt).getTime();
  if (Number.isNaN(started)) return false;
  const start = new Date(`${from}T${timed.start}:00`).getTime();
  const end = new Date(`${to}T${timed.end}:59`).getTime();
  return started >= start && started <= end;
}
