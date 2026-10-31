"use client";

import { useEffect, useState } from "react";
import { authFetch } from "@/lib/utils";

export interface UnreadChat {
  spaceId: string;
  displayName: string;
  senderName: string;
  text: string;
  createTime: string;
}

interface UnreadSummary {
  total: number;
  conversations: UnreadChat[];
}

/** Fired after a conversation is read, so badges update without waiting for the next check. */
export const CHAT_READ_EVENT = "flowtrium:chat-read";
/** Asks the Messages page to open a conversation: detail is the spaceId. */
export const OPEN_CHAT_EVENT = "flowtrium:open-chat";
/** Where the Messages page remembers the conversation to open. */
export const LAST_CHAT_KEY = "googleChatLastConversation";

const REFRESH_MS = 30_000;

// One checker for the whole page however many places show the count (menu badge, pop-up, list).
let summary: UnreadSummary = { total: 0, conversations: [] };
let timer: ReturnType<typeof setInterval> | null = null;
let baselineTaken = false;
const seen = new Map<string, string>();
const listeners = new Set<(s: UnreadSummary) => void>();
const newMessageListeners = new Set<(chat: UnreadChat) => void>();

function check(): void {
  if (document.hidden) return;
  authFetch("/organization/google-chat/unread")
    .then((res) => (res.ok ? res.json() : null))
    .then((json) => {
      if (!json?.data) return;
      const next = json.data as UnreadSummary;
      // A message is "new" when its conversation shows a newer last message than before.
      // The first check only records what's there, so opening the app doesn't pop up old ones.
      for (const chat of next.conversations) {
        const before = seen.get(chat.spaceId);
        if (baselineTaken && (!before || before < chat.createTime)) {
          for (const listener of newMessageListeners) listener(chat);
        }
        seen.set(chat.spaceId, chat.createTime);
      }
      baselineTaken = true;
      summary = next;
      for (const listener of listeners) listener(next);
    })
    .catch(() => {
      // A failed check keeps the last known state.
    });
}

function start(): void {
  if (timer) return;
  check();
  timer = setInterval(check, REFRESH_MS);
  window.addEventListener(CHAT_READ_EVENT, check);
  document.addEventListener("visibilitychange", check);
}

function stopIfIdle(): void {
  if (listeners.size > 0 || newMessageListeners.size > 0) return;
  if (timer) clearInterval(timer);
  timer = null;
  window.removeEventListener(CHAT_READ_EVENT, check);
  document.removeEventListener("visibilitychange", check);
}

/** Unread Google Chat conversations for the signed-in person. Refreshes every 30 seconds. */
export function useUnreadMessages(): UnreadSummary {
  const [state, setState] = useState(summary);
  useEffect(() => {
    listeners.add(setState);
    start();
    return () => {
      listeners.delete(setState);
      stopIfIdle();
    };
  }, []);
  return state;
}

/** Calls back when a new message arrives in any conversation. */
export function useNewMessageAlerts(onMessage: (chat: UnreadChat) => void): void {
  useEffect(() => {
    newMessageListeners.add(onMessage);
    start();
    return () => {
      newMessageListeners.delete(onMessage);
      stopIfIdle();
    };
  }, [onMessage]);
}

/** Marks a conversation read and refreshes the badges. */
export async function markChatRead(spaceId: string): Promise<void> {
  try {
    await authFetch(`/organization/google-chat/conversations/${spaceId}/read`, { method: "POST" });
  } finally {
    window.dispatchEvent(new Event(CHAT_READ_EVENT));
  }
}
