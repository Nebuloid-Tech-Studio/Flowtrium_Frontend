import type { ApiResponse } from "@/lib/api";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";

export interface GoogleDriveStatus {
  connected: boolean;
  status: string | null;
  provider: string | null;
  displayName: string | null;
  driveType: string | null;
}

export interface GoogleDriveConnectResponse {
  authorizationUrl: string;
}

export async function getGoogleDriveStatus(): Promise<
  ApiResponse<GoogleDriveStatus>
> {
  const res = await fetch(
    `${BASE_URL}/organization/google-drive/status`,
    { headers: getAuthHeaders() },
  );
  const json: ApiResponse<GoogleDriveStatus> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function connectGoogleDrive(): Promise<
  ApiResponse<GoogleDriveConnectResponse>
> {
  const res = await fetch(
    `${BASE_URL}/organization/google-drive/connect`,
    {
      method: "POST",
      headers: getAuthHeaders(),
    },
  );
  const json: ApiResponse<GoogleDriveConnectResponse> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function disconnectGoogleDrive(): Promise<ApiResponse<null>> {
  const res = await fetch(
    `${BASE_URL}/organization/google-drive/disconnect`,
    {
      method: "POST",
      headers: getAuthHeaders(),
    },
  );
  const json: ApiResponse<null> = await res.json();
  if (!res.ok) throw json;
  return json;
}
