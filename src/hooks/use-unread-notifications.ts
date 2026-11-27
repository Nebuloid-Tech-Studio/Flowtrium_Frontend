"use client";

import { useEffect, useState } from "react";
import {
  getUnreadCount,
  NOTIFICATIONS_CHANGED,
} from "@/services/notification.service";

const REFRESH_MS = 10_000;

// One checker for the whole page, however many places show the count (the bell and the menu
// both do). It runs only while something is listening.
let count = 0;
let timer: ReturnType<typeof setInterval> | null = null;
const listeners = new Set<(count: number) => void>();
// A slow earlier answer must not undo a newer one, for example right after marking everything read.
let latestCheck = 0;

function check(): void {
  // Skip while the tab is in the background; it catches up when the tab is shown again.
  if (document.hidden) return;
  const request = ++latestCheck;
  getUnreadCount()
    .then((next) => {
      if (request !== latestCheck) return;
      count = next;
      for (const listener of listeners) listener(next);
    })
    .catch(() => {
      // A failed check just leaves the last known number in place.
    });
}

function subscribe(listener: (count: number) => void): () => void {
  listeners.add(listener);
  if (listeners.size === 1) {
    check();
    timer = setInterval(check, REFRESH_MS);
    window.addEventListener(NOTIFICATIONS_CHANGED, check);
    document.addEventListener("visibilitychange", check);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      if (timer) clearInterval(timer);
      timer = null;
      window.removeEventListener(NOTIFICATIONS_CHANGED, check);
      document.removeEventListener("visibilitychange", check);
    }
  };
}

/** How many notifications the signed-in person hasn't read. Refreshes every 10 seconds. */
export function useUnreadNotifications(): number {
  const [unread, setUnread] = useState(count);

  useEffect(() => subscribe(setUnread), []);

  return unread;
}
