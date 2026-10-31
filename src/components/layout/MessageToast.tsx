"use client";

import { MessageSquare, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  LAST_CHAT_KEY,
  OPEN_CHAT_EVENT,
  type UnreadChat,
  useNewMessageAlerts,
} from "@/hooks/use-unread-messages";

const SHOW_MS = 8_000;

/** "Someone messaged you" pop-up in the top-right corner, on every page except Messages itself. */
export default function MessageToast() {
  const router = useRouter();
  const pathname = usePathname();
  const [chat, setChat] = useState<UnreadChat | null>(null);

  const onMessage = useCallback(
    (next: UnreadChat) => {
      // On the Messages page the list already shows it.
      if (window.location.pathname.startsWith("/messages")) return;
      setChat(next);
    },
    [],
  );
  useNewMessageAlerts(onMessage);

  useEffect(() => {
    if (!chat) return;
    const timer = setTimeout(() => setChat(null), SHOW_MS);
    return () => clearTimeout(timer);
  }, [chat]);

  if (!chat || pathname.startsWith("/messages")) return null;

  function open() {
    if (!chat) return;
    try {
      localStorage.setItem(LAST_CHAT_KEY, chat.spaceId);
    } catch {
      // Storage unavailable: Messages opens its first conversation instead.
    }
    window.dispatchEvent(new CustomEvent(OPEN_CHAT_EVENT, { detail: chat.spaceId }));
    setChat(null);
    router.push("/messages");
  }

  const from =
    chat.senderName && chat.senderName !== chat.displayName
      ? `${chat.senderName} in ${chat.displayName}`
      : chat.displayName;

  return (
    <div className="fixed right-5 top-5 z-[70] w-80 rounded-xl border border-[#FECACA] bg-white shadow-xl">
      <div className="flex items-start gap-3 p-4">
        <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FEE2E2]">
          <MessageSquare className="h-4 w-4 text-[#DC2626]" />
          <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-[#DC2626]" />
        </div>
        <button type="button" onClick={open} className="min-w-0 flex-1 text-left">
          <p className="truncate text-[13px] font-semibold text-[#030526]">New message from {from}</p>
          <p className="truncate text-[12px] text-[#6B7280]">{chat.text || "Open to read"}</p>
        </button>
        <button
          type="button"
          onClick={() => setChat(null)}
          aria-label="Dismiss"
          className="text-[#9CA3AF] hover:text-[#374151]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
