"use client";

import type { DeliverableApprovalState } from "@/types/deliverable";

interface ApprovalsFilterTabsProps {
  selectedStatus: "ALL" | DeliverableApprovalState;
  statusCounts: Record<string, number>;
  onStatusChange: (status: "ALL" | DeliverableApprovalState) => void;
}

const tabs: { id: "ALL" | DeliverableApprovalState; label: string; color?: string }[] = [
  { id: "ALL", label: "All" },
  { id: "APPROVED", label: "Approved", color: "#22C55E" },
  { id: "PENDING_APPROVAL", label: "Pending", color: "#F59E0B" },
  { id: "REJECTED", label: "Rejected", color: "#EF4444" },
];

export default function ApprovalsFilterTabs({
  selectedStatus,
  statusCounts,
  onStatusChange,
}: ApprovalsFilterTabsProps) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
      {tabs.map((tab) => {
        const count = statusCounts[tab.id] ?? 0;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onStatusChange(tab.id)}
            className={`inline-flex h-7 items-center rounded-md px-3 text-[11px] font-medium transition-colors ${
              selectedStatus === tab.id
                ? "bg-[#1F254A] text-white"
                : "border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-gray-50"
            }`}
          >
            {tab.color && (
              <span
                className="mr-1.5 h-2 w-2 rounded-full"
                style={{ backgroundColor: tab.color }}
              />
            )}
            {tab.label}
            <span className="ml-1.5 text-[10px] opacity-70">{count}</span>
          </button>
        );
      })}
    </div>
  );
}
