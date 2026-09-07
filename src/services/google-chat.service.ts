import type { ApiResponse } from "@/lib/api";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";
import type {
  GoogleChatConnectResponse,
  GoogleChatMembersResponse,
  GoogleChatMessage,
  GoogleChatMessagesResponse,
  GoogleChatSpace,
  GoogleChatStatus,
} from "@/types/google-chat";

export async function getGoogleChatStatus(): Promise<
  ApiResponse<GoogleChatStatus>
> {
  const res = await fetch(`${BASE_URL}/organization/google-chat/status`, {
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<GoogleChatStatus> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function connectGoogleChat(): Promise<
  ApiResponse<GoogleChatConnectResponse>
> {
  const res = await fetch(`${BASE_URL}/organization/google-chat/connect`, {
    method: "POST",
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<GoogleChatConnectResponse> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function disconnectGoogleChat(): Promise<ApiResponse<null>> {
  const res = await fetch(`${BASE_URL}/organization/google-chat/disconnect`, {
    method: "POST",
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<null> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function initializeGoogleChat(): Promise<
  ApiResponse<GoogleChatSpace>
> {
  const res = await fetch(`${BASE_URL}/organization/google-chat/initialize`, {
    method: "POST",
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<GoogleChatSpace> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function getGoogleChatMessages(
  pageSize?: number,
  pageToken?: string,
): Promise<ApiResponse<GoogleChatMessagesResponse>> {
  const searchParams = new URLSearchParams();
  if (pageSize) searchParams.set("pageSize", String(pageSize));
  if (pageToken) searchParams.set("pageToken", pageToken);
  const qs = searchParams.toString();
  const url = `${BASE_URL}/organization/google-chat/messages${qs ? `?${qs}` : ""}`;
  const res = await fetch(url, { headers: getAuthHeaders() });
  const json: ApiResponse<GoogleChatMessagesResponse> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function sendGoogleChatMessage(
  text: string,
): Promise<ApiResponse<GoogleChatMessage>> {
  const res = await fetch(`${BASE_URL}/organization/google-chat/messages`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ text }),
  });
  const json: ApiResponse<GoogleChatMessage> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function getGoogleChatMembers(): Promise<
  ApiResponse<GoogleChatMembersResponse>
> {
  const res = await fetch(`${BASE_URL}/organization/google-chat/members`, {
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<GoogleChatMembersResponse> = await res.json();
  if (!res.ok) throw json;
  return json;
}
