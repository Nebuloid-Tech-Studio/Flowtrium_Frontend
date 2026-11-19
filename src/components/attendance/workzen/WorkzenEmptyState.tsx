"use client";

import { CalendarClock } from "lucide-react";

interface Props {
  title: string;
  children: React.ReactNode;
}

/**
 * Compact empty state for the WorkZen attendance views. Explains why there are no records
 * without implying zero attendance.
 */
export default function WorkzenEmptyState({ title, children }: Props) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-dashed border-[#D1D5DB] bg-white px-4 py-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF2FF]">
        <CalendarClock className="h-4 w-4 text-[#4F46E5]" />
      </div>
      <div className="min-w-0">
        <p className="text-[13px] font-semibold text-[#111827]">{title}</p>
        <p className="mt-0.5 text-[12px] leading-5 text-[#6B7280]">
          {children}
        </p>
      </div>
    </div>
  );
}
