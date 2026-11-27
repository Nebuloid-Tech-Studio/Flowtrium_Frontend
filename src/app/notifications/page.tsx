"use client";

import {
  AlarmClock,
  AtSign,
  Bell,
  CheckCheck,
  CheckCircle2,
  FolderOpen,
  FolderPlus,
  MessageSquare,
  Paperclip,
  RefreshCw,
  RotateCcw,
  Send,
  UserPlus,
  XCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { Fragment, useCallback, useEffect, useState } from "react";
import PageHeader from "@/components/navigation/PageHeader";
import { useUnreadNotifications } from "@/hooks/use-unread-notifications";
import {
  type AppNotification,
  dayLabel,
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  NOTIFICATIONS_CHANGED,
  notificationLink,
  timeAgo,
} from "@/services/notification.service";

const ICONS: Record<string, { icon: typeof Bell; color: string }> = {
  TASK_ASSIGNED: { icon: UserPlus, color: "#5665F8" },
  REVIEW_REQUESTED: { icon: Send, color: "#F59E0B" },
  TASK_APPROVED: { icon: CheckCircle2, color: "#16A34A" },
  TASK_REJECTED: { icon: XCircle, color: "#EF4444" },
  TASK_REOPENED: { icon: RotateCcw, color: "#EF4444" },
  COMMENT_ADDED: { icon: MessageSquare, color: "#5665F8" },
  DESIGN_DECISION: { icon: CheckCircle2, color: "#5665F8" },
  ADDED_TO_PROJECT: { icon: FolderPlus, color: "#16A34A" },
  DEADLINE_REMINDER: { icon: AlarmClock, color: "#F59E0B" },
  MENTION: { icon: AtSign, color: "#8B5CF6" },
  PROJECT_UPDATED: { icon: FolderOpen, color: "#5665F8" },
  FILE_SHARED: { icon: Paperclip, color: "#0EA5E9" },
  TASK_UPDATED: { icon: RefreshCw, color: "#5665F8" },
  DESIGN_COMMENT: { icon: MessageSquare, color: "#8B5CF6" },
};

type Filter = "all" | "unread";

export default function NotificationsPage() {
  const router = useRouter();
  const [items, setItems] = useState<AppNotification[]>([]);
  const [unread, setUnread] = useState(0);
  const [filter, setFilter] = useState<Filter>("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const unreadElsewhere = useUnreadNotifications();

  const load = useCallback(async (pageToLoad: number, which: Filter) => {
    setLoading(true);
    try {
      const data = await getNotifications(pageToLoad, which === "unread");
      setItems(data.notifications);
      setUnread(data.unread);
      setTotalPages(Math.max(1, data.pagination.totalPages));
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load notifications.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Reloaded when the shared unread count changes, so new notifications appear without a page refresh.
  // biome-ignore lint/correctness/useExhaustiveDependencies: `unreadElsewhere` is the signal to reload
  useEffect(() => {
    load(page, filter);
  }, [load, page, filter, unreadElsewhere]);

  // Keeps the page in step when something is marked read from the bell in the top bar.
  useEffect(() => {
    const refresh = () => load(page, filter);
    window.addEventListener(NOTIFICATIONS_CHANGED, refresh);
    return () => window.removeEventListener(NOTIFICATIONS_CHANGED, refresh);
  }, [load, page, filter]);

  function open(item: AppNotification) {
    if (!item.read) {
      // Shown as read straight away; the server is told in the background.
      setItems((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, read: true } : n)),
      );
      setUnread((n) => Math.max(0, n - 1));
      markNotificationRead(item.id).catch(() => {});
    }
    const link = notificationLink(item);
    if (link) router.push(link);
  }

  async function markAll() {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnread(0);
    try {
      await markAllNotificationsRead();
    } catch {
      load(page, filter);
    }
  }

  function changeFilter(next: Filter) {
    setFilter(next);
    setPage(1);
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Notifications"
        subtitle={unread > 0 ? `${unread} unread` : "You're all caught up."}
      />

      <div className="rounded-xl border border-[#E5E7EB] bg-white">
        <div className="flex items-center justify-between border-b border-[#E5E7EB] px-5 py-3">
          <div className="flex gap-1 rounded-lg bg-[#F3F4F6] p-1">
            {(
              [
                { value: "all", label: "All" },
                {
                  value: "unread",
                  label: `Unread${unread ? ` (${unread})` : ""}`,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => changeFilter(tab.value)}
                aria-pressed={filter === tab.value}
                className={`rounded-md px-3 py-1 text-[12px] font-medium transition-colors ${
                  filter === tab.value
                    ? "bg-white text-[#111827] shadow-sm"
                    : "text-[#6B7280] hover:text-[#111827]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={markAll}
            disabled={unread === 0}
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#5665F8] hover:underline disabled:cursor-default disabled:text-[#9CA3AF] disabled:no-underline"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Mark all as read
          </button>
        </div>

        {error ? (
          <p className="px-5 py-10 text-center text-[13px] font-medium text-[#DC2626]">
            {error}
          </p>
        ) : loading && items.length === 0 ? (
          <div className="space-y-3 p-5">
            {["a", "b", "c", "d"].map((k) => (
              <div
                key={k}
                className="h-12 animate-pulse rounded-lg bg-gray-100"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-5 py-14 text-[#9CA3AF]">
            <Bell className="h-8 w-8" />
            <p className="text-[13px]">
              {filter === "unread"
                ? "Nothing unread."
                : "No notifications yet."}
            </p>
          </div>
        ) : (
          <ul>
            {items.map((item, index) => {
              const { icon: Icon, color } = ICONS[item.type] ?? {
                icon: Bell,
                color: "#6B7280",
              };
              const day = dayLabel(item.createdAt);
              const newDay =
                index === 0 || dayLabel(items[index - 1].createdAt) !== day;
              const link = notificationLink(item);
              return (
                <Fragment key={item.id}>
                  {newDay && (
                    <li className="bg-[#F9FAFB] px-5 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#9CA3AF]">
                      {day}
                    </li>
                  )}
                  <li className="border-b border-[#F3F4F6] last:border-0">
                    <button
                      type="button"
                      onClick={() => open(item)}
                      className={`flex w-full items-start gap-3 px-5 py-3.5 text-left transition-colors hover:bg-gray-50 ${
                        item.read ? "" : "bg-[#F5F7FF]"
                      } ${link || !item.read ? "" : "cursor-default"}`}
                    >
                      <span
                        className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                        style={{ backgroundColor: `${color}1A`, color }}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          className={`block text-[13px] text-[#111827] ${item.read ? "" : "font-semibold"}`}
                        >
                          {item.title}
                        </span>
                        {item.message && (
                          <span className="mt-0.5 block text-[12px] text-[#6B7280]">
                            {item.message}
                          </span>
                        )}
                        {item.available === false && (
                          <span className="mt-0.5 block text-[12px] italic text-[#9CA3AF]">
                            This item was deleted or you no longer have access to it.
                          </span>
                        )}
                        <span className="mt-1 block text-[11px] text-[#9CA3AF]">
                          {item.actorName ? `${item.actorName} · ` : ""}
                          {timeAgo(item.createdAt)}
                        </span>
                      </span>
                      {!item.read && (
                        <span className="mt-2 flex shrink-0 items-center">
                          <span className="h-2 w-2 rounded-full bg-[#5665F8]" />
                          <span className="sr-only">Unread</span>
                        </span>
                      )}
                    </button>
                  </li>
                </Fragment>
              );
            })}
          </ul>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-[#E5E7EB] px-5 py-3 text-[12px] text-[#6B7280]">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="font-medium text-[#5665F8] disabled:text-[#9CA3AF]"
            >
              Newer
            </button>
            <span>
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="font-medium text-[#5665F8] disabled:text-[#9CA3AF]"
            >
              Older
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
