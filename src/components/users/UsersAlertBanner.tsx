"use client";

import { AlertTriangle } from "lucide-react";

export default function UsersAlertBanner() {
  return (
    <div className="flex h-[56px] items-center gap-3 rounded-xl border border-[#F7C8C8] bg-[#FDECEC] px-5">
      <AlertTriangle className="h-5 w-5 shrink-0 text-[#EF4444]" />
      <div className="flex-1">
        <h3 className="text-[13px] font-semibold text-[#EF4444]">
          Critical Alert: 3 Projects Delayed
        </h3>
        <p className="text-[11px] text-[#EF4444]/80">
          Project &quot;Alpha Rebuild&quot; and 2 Others Are Past Their
          Milestones. 5 Team Members Showing High Workload.
        </p>
      </div>
      <button
        type="button"
        className="flex h-[34px] w-[90px] items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[13px] font-medium text-[#374151] hover:bg-gray-50 transition-colors"
      >
        Review
      </button>
    </div>
  );
}
