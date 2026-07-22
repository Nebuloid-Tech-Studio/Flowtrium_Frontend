"use client";

import { Bell } from "lucide-react";

export default function ProjectStatusHeader() {
  return (
    <header className="flex h-[72px] items-center justify-between">
      <div>
        <h1 className="text-[22px] font-semibold text-[#111827]">
          Settings / Project Settings / Project Statuses
        </h1>
        <p className="mt-[2px] text-[13px] text-[#6B7280]">
          Manage your workspace and system preferences.
        </p>
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          className="relative flex h-9 w-9 items-center justify-center rounded-lg text-[#030526] hover:bg-gray-100 transition-colors"
        >
          <Bell className="h-[18px] w-[18px]" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#EF4444]" />
        </button>
        <button
          type="button"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-[#030526] hover:bg-gray-100 transition-colors"
        >
          <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <circle cx="12" cy="12" r="10" fill="#F97316" stroke="none" />
            <circle cx="12" cy="12" r="4" fill="white" />
          </svg>
        </button>
      </div>
    </header>
  );
}
