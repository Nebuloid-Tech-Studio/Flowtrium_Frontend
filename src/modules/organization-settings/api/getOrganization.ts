import type { ApiResponse } from "@/lib/api";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";
import type { OrganizationSettings } from "../types/organization.types";

export async function getOrganization(): Promise<OrganizationSettings | null> {
  const res = await fetch(`${BASE_URL}/organization`, {
    headers: getAuthHeaders(),
  });
  if (res.status === 404) return null;
  const json: ApiResponse<OrganizationSettings> = await res.json();
  if (!res.ok) throw json;
  return json.data ?? null;
}
