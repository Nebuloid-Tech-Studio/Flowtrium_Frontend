import type { ApiResponse } from "@/lib/api";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";

export async function getWorkingDays(): Promise<string[]> {
  const res = await fetch(`${BASE_URL}/organization/working-days`, {
    headers: getAuthHeaders(),
  });
  if (res.status === 404) return [];
  const json: ApiResponse<{ workingDays: Record<string, boolean> }> = await res.json();
  if (!res.ok) throw json;
  const wd = json.data?.workingDays;
  if (!wd) return [];
  return Object.entries(wd)
    .filter(([, v]) => v)
    .map(([k]) => k.charAt(0).toUpperCase() + k.slice(1));
}
