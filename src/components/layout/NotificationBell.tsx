"use client";

import { Bell, CheckCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useUnreadNotifications } from "@/hooks/use-unread-notifications";
import {
  type AppNotification,
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  notificationLink,
  timeAgo,
} from "@/services/notification.service";

const PREVIEW_COUNT = 6;

/** The bell in the top bar: an unread count, and a quick look at the latest notifications. */
export default function NotificationBell() {
  const router = useRouter();
  const unread = useUnreadNotifications();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<AppNotification[] | null>(null);
  const [failed, setFailed] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // Reloaded each time the panel opens, and again if the unread count changes while it is open.
  // biome-ignore lint/correctness/useExhaustiveDependencies: `unread` is the signal to reload
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    getNotifications(1)
      .then((data) => {
        if (cancelled) return;
        setItems(data.notifications.slice(0, PREVIEW_COUNT));
        setFailed(false);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [open, unread]);

  // Close on a click outside the panel, or on Escape.
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function openItem(item: AppNotification) {
    if (!item.read) {
      setItems(
        (prev) =>
          prev?.map((n) => (n.id === item.id ? { ...n, read: true } : n)) ??
          null,
      );
      markNotificationRead(item.id).catch(() => {});
    }
    setOpen(false);
    const link = notificationLink(item);
    if (link) router.push(link);
  }

  return (
    <div ref={panelRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={
          unread > 0 ? `Notifications, ${unread} unread` : "Notifications"
        }
        className="relative flex h-9 w-9 items-center justify-center rounded-lg text-[#030526] transition-colors hover:bg-gray-100"
      >
        <Bell className="h-[18px] w-[18px]" />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#EF4444] px-1 text-[10px] font-semibold leading-none text-white">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-11 z-40 w-[360px] overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] px-4 py-3">
            <h3 className="text-[14px] font-semibold text-[#111827]">
              Notifications
            </h3>
            <button
              type="button"
              onClick={() => {
                setItems(
                  (prev) => prev?.map((n) => ({ ...n, read: true })) ?? null,
                );
                markAllNotificationsRead().catch(() => {});
              }}
              disabled={unread === 0}
              className="inline-flex items-center gap-1 text-[12px] font-medium text-[#5665F8] hover:underline disabled:cursor-default disabled:text-[#9CA3AF] disabled:no-underline"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Mark all read
            </button>
          </div>

          <div className="max-h-[380px] overflow-y-auto">
            {failed ? (
              <p className="px-4 py-8 text-center text-[13px] text-[#DC2626]">
                Couldn&apos;t load notifications.
              </p>
            ) : items === null ? (
              <div className="space-y-2 p-4">
                {["a", "b", "c"].map((k) => (
                  <div
                    key={k}
                    className="h-11 animate-pulse rounded-lg bg-gray-100"
                  />
                ))}
              </div>
            ) : items.length === 0 ? (
              <p className="px-4 py-10 text-center text-[13px] text-[#9CA3AF]">
                No notifications yet.
              </p>
            ) : (
              items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openItem(item)}
                  className={`flex w-full items-start gap-2.5 border-b border-[#F3F4F6] px-4 py-3 text-left transition-colors last:border-0 hover:bg-gray-50 ${
                    item.read ? "" : "bg-[#F5F7FF]"
                  }`}
                >
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${item.read ? "bg-transparent" : "bg-[#5665F8]"}`}
                  />
                  <span className="min-w-0 flex-1">
                    <span
                      className={`block text-[13px] text-[#111827] ${item.read ? "" : "font-semibold"}`}
                    >
                      {item.title}
                    </span>
                    {item.message && (
                      <span className="mt-0.5 block truncate text-[12px] text-[#6B7280]">
                        {item.message}
                      </span>
                    )}
                    {item.available === false && (
                      <span className="mt-0.5 block text-[12px] italic text-[#9CA3AF]">
                        No longer available
                      </span>
                    )}
                    <span className="mt-0.5 block text-[11px] text-[#9CA3AF]">
                      {item.actorName ? `${item.actorName} · ` : ""}
                      {timeAgo(item.createdAt)}
                    </span>
                  </span>
                </button>
              ))
            )}
          </div>

          <Link
            href="/notifications"
            onClick={() => setOpen(false)}
            className="block border-t border-[#E5E7EB] px-4 py-2.5 text-center text-[12px] font-medium text-[#5665F8] hover:bg-gray-50"
          >
            View all notifications
          </Link>
        </div>
      )}
    </div>
  );
}
