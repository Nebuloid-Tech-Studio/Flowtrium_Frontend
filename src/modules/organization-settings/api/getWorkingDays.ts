import type { ApiResponse } from "@/lib/api";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";

const REVERSE_DAY_MAP: Record<string, string> = {
  MONDAY: "Monday",
  TUESDAY: "Tuesday",
  WEDNESDAY: "Wednesday",
  THURSDAY: "Thursday",
  FRIDAY: "Friday",
  SATURDAY: "Saturday",
  SUNDAY: "Sunday",
};

export async function getWorkingDays(): Promise<string[]> {
  const res = await fetch(`${BASE_URL}/organization/working-days`, {
    headers: getAuthHeaders(),
  });
  if (res.status === 404) return [];
  const json: ApiResponse<{ days: string[] }> = await res.json();
  if (!res.ok) throw json;
  const rawDays = json.data?.days ?? [];
  return rawDays.map((d) => REVERSE_DAY_MAP[d] ?? d);
}
