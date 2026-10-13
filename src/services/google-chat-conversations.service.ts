import type { ApiResponse } from "@/lib/api";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";
import type {
  GoogleChatMessage,
  GoogleChatMessagesResponse,
} from "@/types/google-chat";

export type ConversationType = "DIRECT_MESSAGE" | "GROUP_CHAT" | "SPACE";

export interface Conversation {
  spaceId: string;
  type: ConversationType;
  displayName: string;
}

export interface Colleague {
  id: number;
  name: string;
}

const URL = `${BASE_URL}/organization/google-chat`;

async function send<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${URL}${path}`, {
    ...init,
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<T> = await res.json();
  if (!res.ok) throw json;
  return json.data as T;
}

export interface ConversationList {
  conversations: Conversation[];
  /** The signed-in person's own Google Chat id, used to tell their messages from others'. */
  self: string | null;
}

export function getConversations(): Promise<ConversationList> {
  return send<ConversationList>("/conversations");
}

export async function getColleagues(): Promise<Colleague[]> {
  const data = await send<{ colleagues: Colleague[] }>("/colleagues");
  return data.colleagues;
}

export function openDirectMessage(userId: number): Promise<Conversation> {
  return send<Conversation>("/conversations/direct", {
    method: "POST",
    body: JSON.stringify({ userId }),
  });
}

export function createSpace(
  name: string,
  memberIds: number[],
): Promise<Conversation> {
  return send<Conversation>("/conversations/spaces", {
    method: "POST",
    body: JSON.stringify({ name, memberIds }),
  });
}

export function getConversationMessages(
  spaceId: string,
): Promise<GoogleChatMessagesResponse> {
  return send<GoogleChatMessagesResponse>(
    `/conversations/${spaceId}/messages`,
  );
}

export function sendConversationMessage(
  spaceId: string,
  text: string,
): Promise<GoogleChatMessage> {
  return send<GoogleChatMessage>(`/conversations/${spaceId}/messages`, {
    method: "POST",
    body: JSON.stringify({ text }),
  });
}
