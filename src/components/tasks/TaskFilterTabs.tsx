"use client";

interface TaskFilterTabsProps {
  statuses: { id: string; name: string; color: string }[];
  selectedStatus: string;
  statusCounts: Record<string, number>;
  onStatusChange: (statusId: string) => void;
}

export default function TaskFilterTabs({
  statuses,
  selectedStatus,
  statusCounts,
  onStatusChange,
}: TaskFilterTabsProps) {
  const totalCount = Object.values(statusCounts).reduce((a, b) => a + b, 0);

  return (
    <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
      <button
        type="button"
        onClick={() => onStatusChange("All")}
        className={`inline-flex h-7 items-center rounded-md px-3 text-[11px] font-medium transition-colors ${
          selectedStatus === "All"
            ? "bg-[#1F254A] text-white"
            : "border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-gray-50"
        }`}
      >
        All
        <span className="ml-1.5 text-[10px] opacity-70">{totalCount}</span>
      </button>
      {statuses.map((status) => (
        <button
          key={status.id}
          type="button"
          onClick={() => onStatusChange(status.id)}
          className={`inline-flex h-7 items-center rounded-md px-3 text-[11px] font-medium transition-colors ${
            selectedStatus === status.id
              ? "bg-[#1F254A] text-white"
              : "border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-gray-50"
          }`}
        >
          <span
            className="mr-1.5 h-2 w-2 rounded-full"
            style={{ backgroundColor: status.color }}
          />
          {status.name}
          {statusCounts[status.id] !== undefined && (
            <span className="ml-1.5 text-[10px] opacity-70">
              {statusCounts[status.id]}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
