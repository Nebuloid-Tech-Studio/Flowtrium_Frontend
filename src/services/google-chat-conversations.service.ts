import type { ApiResponse } from "@/lib/api";
import { authFetch, BASE_URL, getAuthHeaders } from "@/lib/utils";
import type {
  GoogleChatAttachment,
  GoogleChatDraft,
  GoogleChatMember,
  GoogleChatMention,
  GoogleChatMessage,
  GoogleChatMessagesResponse,
} from "@/types/google-chat";

export type ConversationType = "DIRECT_MESSAGE" | "GROUP_CHAT" | "SPACE";

export interface Conversation {
  spaceId: string;
  type: ConversationType;
  displayName: string;
  /** Invited but not yet accepted in Google Chat; it can't be opened here until then. */
  pending?: boolean;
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

export async function getConversationMembers(spaceId: string): Promise<GoogleChatMember[]> {
  const data = await send<{ members: GoogleChatMember[] }>(`/conversations/${spaceId}/members`);
  return data.members;
}

/** Largest file Google Chat accepts through Flowtrium (the server's upload limit). */
export const CHAT_FILE_MAX_BYTES = 25 * 1024 * 1024;

/** Sends a file (with optional text) to Google Chat as an attachment. */
export async function sendConversationFile(
  spaceId: string,
  text: string,
  file: File,
  mentions: GoogleChatMention[] = [],
): Promise<GoogleChatMessage> {
  const form = new FormData();
  form.append("text", text);
  form.append("mentions", JSON.stringify(mentions));
  form.append("file", file);
  const res = await authFetch(
    `/organization/google-chat/conversations/${spaceId}/messages`,
    { method: "POST", body: form },
  );
  const json: ApiResponse<GoogleChatMessage> = await res.json();
  if (!res.ok) throw json;
  return json.data as GoogleChatMessage;
}

/** A Chat attachment's contents, fetched with the person's own Google access. */
export async function fetchConversationAttachment(
  spaceId: string,
  attachment: GoogleChatAttachment,
): Promise<Blob> {
  if (!attachment.resourceName) throw new Error("This file can't be opened here.");
  const params = new URLSearchParams({
    resource: attachment.resourceName,
    name: attachment.contentName,
  });
  const res = await authFetch(
    `/organization/google-chat/conversations/${spaceId}/attachments?${params}`,
  );
  if (!res.ok) {
    const json = await res.json().catch(() => null);
    throw new Error(json?.message || "The file could not be loaded.");
  }
  // The server always sends a generic type; restore the real one so images display.
  return new Blob([await res.blob()], { type: attachment.contentType });
}

/** Saves a Chat attachment to the computer. */
export function saveBlob(blob: Blob, fileName: string): void {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

/** Downloads a file attached in Google Chat, using the person's own Google access. */
export async function downloadConversationAttachment(
  spaceId: string,
  attachment: GoogleChatAttachment,
): Promise<void> {
  if (!attachment.resourceName) return;
  saveBlob(await fetchConversationAttachment(spaceId, attachment), attachment.contentName);
}

export function sendConversationMessage(
  spaceId: string,
  draft: string | GoogleChatDraft,
): Promise<GoogleChatMessage> {
  return send<GoogleChatMessage>(`/conversations/${spaceId}/messages`, {
    method: "POST",
    body: JSON.stringify(typeof draft === "string" ? { text: draft } : draft),
  });
}
