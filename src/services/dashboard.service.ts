import type { ApiResponse } from "@/lib/api";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";
import type { DashboardData } from "@/types/dashboard";

export async function getDashboard(): Promise<ApiResponse<DashboardData>> {
  const res = await fetch(`${BASE_URL}/dashboard`, { headers: getAuthHeaders() });
  const json: ApiResponse<DashboardData> = await res.json();
  if (!res.ok) throw json;
  return json;
}