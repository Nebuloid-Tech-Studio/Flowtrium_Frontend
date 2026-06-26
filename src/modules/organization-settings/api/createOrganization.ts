import type { ApiResponse } from "@/lib/api";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";
import type { OrganizationSettings } from "../types/organization.types";

export async function createOrganization(
  data: OrganizationSettings,
): Promise<OrganizationSettings> {
  const res = await fetch(`${BASE_URL}/organization`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  const json: ApiResponse<OrganizationSettings> = await res.json();
  if (!res.ok) throw json;
  if (!json.data) throw new Error("Failed to create organization");
  return json.data;
}
