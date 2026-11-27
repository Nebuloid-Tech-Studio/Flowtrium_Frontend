import { authFetch, decodeAccessToken } from "@/lib/utils";
import { notificationPath } from "@/lib/notification-link";

export interface AppNotification {
  id: string;
  type: string;
  title: string;
  message: string | null;
  taskId: string | null;
  /** For a subtask notification, the parent task. The link opens the subtask under it. */
  parentTaskId?: string | null;
  projectId: string | null;
  deliverableId?: string | null;
  /** False when what it was about has been deleted or can no longer be opened. */
  available?: boolean;
  actorName: string | null;
  read: boolean;
  createdAt: string;
}

export interface NotificationPage {
  notifications: AppNotification[];
  unread: number;
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

/** Fired after anything changes what is unread, so the bell and the menu update at once. */
export const NOTIFICATIONS_CHANGED = "flowtrium:notifications-changed";

async function request<T>(path: string, method = "GET"): Promise<T> {
  const res = await authFetch(`/notifications${path}`, { method });
  const body = await res.json();
  if (!res.ok) throw new Error(body?.message || "Request failed");
  return body.data as T;
}

export function getNotifications(
  page: number,
  unreadOnly = false,
): Promise<NotificationPage> {
  return request<NotificationPage>(
    `?page=${page}&limit=20${unreadOnly ? "&unread=true" : ""}`,
  );
}

export async function getUnreadCount(): Promise<number> {
  return (await request<{ unread: number }>("/unread-count")).unread;
}

export async function markNotificationRead(id: string): Promise<void> {
  await request<null>(`/${id}/read`, "POST");
  window.dispatchEvent(new Event(NOTIFICATIONS_CHANGED));
}

export async function markAllNotificationsRead(): Promise<void> {
  await request<{ updated: number }>("/read-all", "POST");
  window.dispatchEvent(new Event(NOTIFICATIONS_CHANGED));
}

/** Where clicking a notification leads, or null when there is nothing to open. */
export function notificationLink(item: AppNotification): string | null {
  const role = decodeAccessToken()?.role;
  return notificationPath(item, { reviewsDesigns: role === "OWNER" || role === "MANAGER" });
}

export function timeAgo(iso: string): string {
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? "" : "s"} ago`;
  return new Date(iso).toLocaleDateString([], { day: "numeric", month: "short" });
}

/** "Today", "Yesterday", or the date: the heading a notification is listed under. */
export function dayLabel(iso: string): string {
  const date = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString([], {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}
