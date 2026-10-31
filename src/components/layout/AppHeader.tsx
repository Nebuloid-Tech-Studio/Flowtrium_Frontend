"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { decodeAccessToken } from "@/lib/utils";
import GlobalSearch from "./GlobalSearch";
import MessageToast from "./MessageToast";
import NotificationToast from "./NotificationToast";
import { useHeaderActionsSlot } from "./HeaderActionsSlot";
import NotificationBell from "./NotificationBell";

export default function AppHeader() {
  const { registerSlot, registerTitleSlot } = useHeaderActionsSlot();
  const [role, setRole] = useState<string | null>(null);
  const pathname = usePathname();

  // Read after mount: the token is in localStorage, which the server render can't see.
  useEffect(() => {
    setRole(decodeAccessToken()?.role ?? null);
  }, []);

  const canCreate = role === "OWNER" || role === "MANAGER";

  // Already on that page: ask it to open its form instead of navigating to the same place.
  function openHere(e: React.MouseEvent, path: string, eventName: string) {
    if (pathname === path) {
      e.preventDefault();
      window.dispatchEvent(new Event(eventName));
    }
  }

  return (
    <header className="flex min-h-12 flex-wrap items-start justify-between gap-3">
      <div ref={registerTitleSlot} className="min-w-64 flex-1 empty:hidden" />
      <div className="flex min-h-12 flex-1 flex-wrap items-center justify-end gap-3">
        <GlobalSearch />
        {canCreate && (
          <>
            <Link
              href="/projects?new=1"
              onClick={(e) => openHere(e, "/projects", "flowtrium:new-project")}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D9DBEA] bg-white px-3 text-[12px] font-medium text-[#030526] transition-colors hover:bg-gray-50"
            >
              <Plus className="h-3.5 w-3.5" />
              Project
            </Link>
            <Link
              href="/tasks?new=1"
              onClick={(e) => openHere(e, "/tasks", "flowtrium:new-task")}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#030526] px-3 text-[12px] font-medium text-white transition-colors hover:bg-[#0a0f3a]"
            >
              <Plus className="h-3.5 w-3.5" />
              Task
            </Link>
          </>
        )}
        <NotificationBell />
        <MessageToast />
        <NotificationToast />
        <div
          ref={registerSlot}
          className="flex items-center gap-3 empty:hidden"
        />
      </div>
    </header>
  );
}
