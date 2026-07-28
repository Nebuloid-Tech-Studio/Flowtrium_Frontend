import type { ApiResponse } from "@/lib/api";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";

const DAY_MAP: Record<string, string> = {
  Monday: "MONDAY",
  Tuesday: "TUESDAY",
  Wednesday: "WEDNESDAY",
  Thursday: "THURSDAY",
  Friday: "FRIDAY",
  Saturday: "SATURDAY",
  Sunday: "SUNDAY",
};

const ALL_DAY_ENUMS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"];

export async function updateWorkingDays(days: string[]): Promise<string[]> {
  const workingDaySet = new Set(days.map((d) => DAY_MAP[d] ?? d));
  const dayEntries = ALL_DAY_ENUMS.map((dayOfWeek) => ({
    dayOfWeek,
    isWorkingDay: workingDaySet.has(dayOfWeek),
  }));

  const res = await fetch(`${BASE_URL}/organization/working-days`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify({ days: dayEntries }),
  });
  const json: ApiResponse<{ workingDays: Record<string, boolean> }> = await res.json();
  if (!res.ok) throw json;
  const wd = json.data?.workingDays;
  if (!wd) return [];
  return Object.entries(wd)
    .filter(([, v]) => v)
    .map(([k]) => k.charAt(0).toUpperCase() + k.slice(1));
}
