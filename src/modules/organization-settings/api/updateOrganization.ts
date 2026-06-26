import type { ApiResponse } from "@/lib/api";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";
import type { OrganizationSettings } from "../types/organization.types";

export async function updateOrganization(
  data: Partial<OrganizationSettings>,
): Promise<OrganizationSettings> {
  const res = await fetch(`${BASE_URL}/organization`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  const json: ApiResponse<OrganizationSettings> = await res.json();
  if (!res.ok) throw json;
  if (!json.data) throw new Error("Failed to update organization");
  return json.data;
}
