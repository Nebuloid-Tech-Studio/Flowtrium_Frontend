import type { ApiResponse } from "@/lib/api";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";

/** Safe fields only. The server never sends tokens, scopes or WorkZen's internal ids. */
export interface WorkzenStatus {
  configured: boolean;
  connected: boolean;
  status:
    | "CONNECTED"
    | "DISCONNECTED"
    | "REAUTH_REQUIRED"
    | "REVOCATION_PENDING"
    | null;
  workzenOrganizationName: string | null;
  workzenOrganizationLinked: boolean;
  webhookActive: boolean;
  connectedAt: string | null;
  lastSuccessfulSyncAt: string | null;
  syncStatus: string | null;
  lastErrorCode: string | null;
}

export interface WorkzenConnectResponse {
  authorizationUrl: string;
}

export async function getWorkzenStatus(): Promise<ApiResponse<WorkzenStatus>> {
  const res = await fetch(`${BASE_URL}/organization/workzen/status`, {
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<WorkzenStatus> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function connectWorkzen(): Promise<
  ApiResponse<WorkzenConnectResponse>
> {
  const res = await fetch(`${BASE_URL}/organization/workzen/connect`, {
    method: "POST",
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<WorkzenConnectResponse> = await res.json();
  if (!res.ok) throw json;
  return json;
}

/**
 * What WorkZen recorded for the submitted suggestions. Suggestions are only PENDING (awaiting a
 * WorkZen owner/admin decision) or CONFLICT; nothing is linked until WorkZen approves it there.
 */
export interface WorkzenEmployeeSyncResult {
  submitted: number;
  byStatus: Record<string, number>;
}

/** Owner only. Submits this organization's active employees to WorkZen as link suggestions. */
export async function suggestWorkzenEmployees(): Promise<
  ApiResponse<WorkzenEmployeeSyncResult>
> {
  const res = await fetch(
    `${BASE_URL}/organization/workzen/employees/suggest`,
    {
      method: "POST",
      headers: getAuthHeaders(),
    },
  );
  const json: ApiResponse<WorkzenEmployeeSyncResult> & { code?: string } =
    await res.json();
  // Include the HTTP status: authorization failures carry no code, only a 403.
  if (!res.ok) throw { ...json, status: res.status };
  return json;
}

export async function disconnectWorkzen(): Promise<ApiResponse<null>> {
  const res = await fetch(`${BASE_URL}/organization/workzen/disconnect`, {
    method: "POST",
    headers: { ...getAuthHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify({ confirm: true }),
  });
  const json: ApiResponse<null> = await res.json();
  if (!res.ok) throw json;
  return json;
}
