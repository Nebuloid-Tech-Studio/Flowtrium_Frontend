import type { ApiResponse } from "@/lib/api";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";
import type { WorkingSchedule } from "../types/working-schedule.types";

const SHIFT_TYPE_MAP: Record<string, string> = {
  Morning: "MORNING",
  Afternoon: "AFTERNOON",
  Evening: "EVENING",
  Night: "NIGHT",
  Custom: "CUSTOM",
};

const DAY_MAP: Record<string, string> = {
  Monday: "MONDAY",
  Tuesday: "TUESDAY",
  Wednesday: "WEDNESDAY",
  Thursday: "THURSDAY",
  Friday: "FRIDAY",
  Saturday: "SATURDAY",
  Sunday: "SUNDAY",
};

const ALL_DAYS = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
];

export async function updateWorkingSchedule(
  data: WorkingSchedule,
): Promise<WorkingSchedule> {
  const workingDayEnums = data.workingDays.map((d) => DAY_MAP[d]);
  const nonWorkingDays = ALL_DAYS.filter((d) => !workingDayEnums.includes(d));

  const body = {
    shiftType: SHIFT_TYPE_MAP[data.shiftType] ?? data.shiftType,
    startTime: data.startTime,
    endTime: data.endTime,
    nonWorkingDays,
  };

  const res = await fetch(`${BASE_URL}/organization/working-schedule`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify(body),
  });
  const json: ApiResponse<WorkingSchedule> = await res.json();
  if (!res.ok) throw json;
  if (!json.data) throw new Error("Failed to update working schedule");
  return json.data;
}
