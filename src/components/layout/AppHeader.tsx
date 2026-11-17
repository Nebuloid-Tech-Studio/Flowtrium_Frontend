"use client";

import GlobalSearch from "./GlobalSearch";
import MessageToast from "./MessageToast";
import NotificationToast from "./NotificationToast";
import { useHeaderActionsSlot } from "./HeaderActionsSlot";
import NotificationBell from "./NotificationBell";

export default function AppHeader() {
  const { registerSlot, registerTitleSlot } = useHeaderActionsSlot();

  return (
    <header className="flex min-h-12 flex-wrap items-start justify-between gap-3">
      <div ref={registerTitleSlot} className="min-w-64 flex-1 empty:hidden" />
      <div className="flex min-h-12 flex-1 flex-wrap items-center justify-end gap-3">
        <GlobalSearch />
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
