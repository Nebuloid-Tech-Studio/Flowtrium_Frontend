"use client";

import { Layers } from "lucide-react";

export default function ProjectStatusEmpty() {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F3F4F6]">
        <Layers className="h-7 w-7 text-[#9CA3AF]" />
      </div>
      <div className="mt-4 text-center">
        <p className="text-[15px] font-semibold text-[#111827]">
          No Project Statuses Found
        </p>
        <p className="mt-1 text-[13px] text-[#6B7280]">
          Project statuses are automatically created when a new organization is created.
        </p>
      </div>
    </div>
  );
}
