"use client";

import { Bell, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useUnreadNotifications } from "@/hooks/use-unread-notifications";
import { playNotificationSound } from "@/lib/notification-sound";
import {
  type AppNotification,
  getNotifications,
  notificationLink,
} from "@/services/notification.service";

const SHOW_MS = 8_000;

/** Pops up the newest notification (task assigned, review requested, mention, deadline…) when one arrives. */
export default function NotificationToast() {
  const router = useRouter();
  const unread = useUnreadNotifications();
  const previous = useRef<number | null>(null);
  const mountedAt = useRef(Date.now());
  const [item, setItem] = useState<AppNotification | null>(null);
  const progressRef = useRef<SVGRectElement>(null);

  useEffect(() => {
    const before = previous.current;
    previous.current = unread;
    // Counts that arrive while the page is still loading are the starting point, not something new.
    if (before === null || Date.now() - mountedAt.current < 5_000 || unread <= before) return;
    getNotifications(1, true)
      .then((data) => {
        const newest = data.notifications[0];
        if (newest) {
          setItem(newest);
          playNotificationSound();
        }
      })
      .catch(() => {
        // Without details the bell count still shows it.
      });
  }, [unread]);

  useEffect(() => {
    if (!item) return;
    const timer = setTimeout(() => setItem(null), SHOW_MS);
    return () => clearTimeout(timer);
  }, [item]);

  useEffect(() => {
    const el = progressRef.current;
    if (!el || !item || typeof el.animate !== "function") return;
    const animation = el.animate(
      [{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }],
      { duration: SHOW_MS, fill: "forwards" },
    );
    return () => animation.cancel();
  }, [item]);

  if (!item) return null;

  function open() {
    if (!item) return;
    const link = notificationLink(item) ?? "/notifications";
    setItem(null);
    router.push(link);
  }

  return (
    <div
      key={item.id}
      className="fixed right-5 top-24 z-[70] w-80 animate-in fade-in slide-in-from-top-4 duration-300"
    >
      <div className="relative rounded-xl border border-[#C7D2FE] bg-white shadow-xl">
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          aria-hidden="true"
        >
          <rect
            ref={progressRef}
            x="1"
            y="1"
            width="100%"
            height="100%"
            rx="12"
            pathLength={100}
            fill="none"
            stroke="#4F46E5"
            strokeWidth="2"
            strokeDasharray="100"
            strokeDashoffset="100"
          />
        </svg>
      <div className="flex items-start gap-3 p-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EEF2FF]">
          <Bell className="h-4 w-4 text-[#4F46E5]" />
        </div>
        <button type="button" onClick={open} className="min-w-0 flex-1 text-left">
          <p className="line-clamp-2 text-[13px] font-semibold text-[#030526]">{item.title}</p>
          {item.message && <p className="truncate text-[12px] text-[#6B7280]">{item.message}</p>}
        </button>
        <button
          type="button"
          onClick={() => setItem(null)}
          aria-label="Dismiss"
          className="text-[#9CA3AF] hover:text-[#374151]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      </div>
    </div>
  );
}
