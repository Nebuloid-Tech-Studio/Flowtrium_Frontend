import type { ApiResponse } from "@/lib/api";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";
import type { Holiday, HolidayInput } from "../types/holiday.types";

const URL = `${BASE_URL}/organization/holidays`;

async function send<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, headers: getAuthHeaders() });
  const json: ApiResponse<T> = await res.json();
  if (!res.ok) throw json;
  return json.data as T;
}

export function getHolidays(): Promise<Holiday[]> {
  return send<Holiday[]>(URL);
}

export function createHoliday(data: HolidayInput): Promise<Holiday> {
  return send<Holiday>(URL, { method: "POST", body: JSON.stringify(data) });
}

export function updateHoliday(id: string, data: HolidayInput): Promise<Holiday> {
  return send<Holiday>(`${URL}/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export function deleteHoliday(id: string): Promise<null> {
  return send<null>(`${URL}/${id}`, { method: "DELETE" });
}
