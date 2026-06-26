import type { ApiResponse } from "@/lib/api";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";
import type { WorkingSchedule } from "../types/working-schedule.types";

const REVERSE_DAY_MAP: Record<string, string> = {
  MONDAY: "Monday",
  TUESDAY: "Tuesday",
  WEDNESDAY: "Wednesday",
  THURSDAY: "Thursday",
  FRIDAY: "Friday",
  SATURDAY: "Saturday",
  SUNDAY: "Sunday",
};

const REVERSE_SHIFT_MAP: Record<string, string> = {
  MORNING: "Morning",
  AFTERNOON: "Afternoon",
  EVENING: "Evening",
  NIGHT: "Night",
  CUSTOM: "Custom",
};

const ALL_DAY_ENUMS = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
];

interface RawSchedule {
  startTime: string;
  endTime: string;
  shiftType: string;
  nonWorkingDays: string[];
}

export async function getWorkingSchedule(): Promise<WorkingSchedule | null> {
  const res = await fetch(`${BASE_URL}/organization/working-schedule`, {
    headers: getAuthHeaders(),
  });
  if (res.status === 404) return null;
  const json: ApiResponse<RawSchedule> = await res.json();
  if (!res.ok) throw json;
  const raw = json.data;
  if (!raw?.startTime) return null;

  const nonWorkingEnums = raw.nonWorkingDays ?? [];
  const workingDays = ALL_DAY_ENUMS.filter(
    (d) => !nonWorkingEnums.includes(d),
  ).map((d) => REVERSE_DAY_MAP[d]);

  let weeklyOffType = "Saturday + Sunday";
  let customWeeklyOffDays: string[] = [];

  if (nonWorkingEnums.length === 1) {
    weeklyOffType = REVERSE_DAY_MAP[nonWorkingEnums[0]] ?? "Custom";
  } else if (nonWorkingEnums.length === 2) {
    const hasSaturday = nonWorkingEnums.includes("SATURDAY");
    const hasSunday = nonWorkingEnums.includes("SUNDAY");
    if (hasSaturday && hasSunday) {
      weeklyOffType = "Saturday + Sunday";
    } else {
      weeklyOffType = "Custom";
      customWeeklyOffDays = nonWorkingEnums.map((d) => REVERSE_DAY_MAP[d]);
    }
  } else if (nonWorkingEnums.length > 2) {
    weeklyOffType = "Custom";
    customWeeklyOffDays = nonWorkingEnums.map((d) => REVERSE_DAY_MAP[d]);
  }

  return {
    workingDays,
    shiftType: REVERSE_SHIFT_MAP[raw.shiftType] ?? raw.shiftType,
    startTime: raw.startTime,
    endTime: raw.endTime,
    weeklyOffType,
    customWeeklyOffDays,
  };
}
