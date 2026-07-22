"use client";

import { Bell, Plus, ChevronDown } from "lucide-react";

interface ProjectTemplateHeaderProps {
  onCreateTemplate?: () => void;
  canCreate: boolean;
}

export default function ProjectTemplateHeader({
  onCreateTemplate,
  canCreate,
}: ProjectTemplateHeaderProps) {
  return (
    <header className="flex h-[72px] items-center justify-between">
      <div>
        <h1 className="text-[22px] font-semibold text-[#111827]">
          Settings / Projects / Project Templates
        </h1>
        <p className="mt-[2px] text-[13px] text-[#6B7280]">
          Manage your workspace and system preferences.
        </p>
      </div>
      <div className="flex items-center gap-3">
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
          <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <circle cx="12" cy="12" r="10" fill="#F97316" stroke="none" />
            <circle cx="12" cy="12" r="4" fill="white" />
          </svg>
        </button>
        {canCreate && (
          <button
            type="button"
            onClick={onCreateTemplate}
            className="ml-1 inline-flex h-[38px] items-center gap-0 rounded-lg bg-[#3B82F6] text-sm font-medium text-white hover:bg-[#2563EB] transition-colors overflow-hidden"
          >
            <span className="inline-flex items-center gap-2 px-4 h-full">
              <Plus className="h-4 w-4" />
              Create Template
            </span>
            <span className="flex h-full w-[30px] items-center justify-center border-l border-white/20">
              <ChevronDown className="h-3.5 w-3.5" />
            </span>
          </button>
        )}
      </div>
    </header>
  );
}
