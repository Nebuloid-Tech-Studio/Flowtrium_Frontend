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

export async function updateWorkingDays(days: string[]): Promise<string[]> {
  const dayEnums = days.map((d) => DAY_MAP[d] ?? d);
  const res = await fetch(`${BASE_URL}/organization/working-days`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify({ days: dayEnums }),
  });
  const json: ApiResponse<{ days: string[] }> = await res.json();
  if (!res.ok) throw json;
  return (json.data?.days ?? []).map((d) => {
    const entry = Object.entries(DAY_MAP).find(([, v]) => v === d);
    return entry ? entry[0] : d;
  });
}
