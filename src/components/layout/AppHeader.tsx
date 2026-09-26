"use client";

import { Bell, Moon } from "lucide-react";
import { useHeaderActionsSlot } from "./HeaderActionsSlot";

export default function AppHeader() {
  const { registerSlot, registerTitleSlot } = useHeaderActionsSlot();

  return (
    <header className="flex min-h-12 flex-wrap items-start justify-between gap-3">
      <div ref={registerTitleSlot} className="min-w-64 flex-1 empty:hidden" />
      <div className="flex min-h-12 flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-[#030526] hover:bg-gray-100 transition-colors"
        >
          <Bell className="h-[18px] w-[18px]" />
        </button>
        <button
          type="button"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-[#030526] hover:bg-gray-100 transition-colors"
        >
          <Moon className="h-[18px] w-[18px]" />
        </button>
        <div
          ref={registerSlot}
          className="flex items-center gap-3 empty:hidden"
        />
      </div>
    </header>
  );
}
