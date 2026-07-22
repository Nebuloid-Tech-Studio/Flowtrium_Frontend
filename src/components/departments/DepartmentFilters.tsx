"use client";

import { Search, ChevronDown } from "lucide-react";

interface DepartmentFiltersProps {
  search: string;
  onSearchChange: (search: string) => void;
  statusFilter: string;
  onStatusChange: (status: string) => void;
}

export default function DepartmentFilters({
  search,
  onSearchChange,
  statusFilter,
  onStatusChange,
}: DepartmentFiltersProps) {
  return (
    <>
      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
        <input
          type="text"
          placeholder="Search departments..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="h-8 w-60 rounded-md border border-[#E5E7EB] pl-9 pr-3 text-xs text-[#374151] outline-none placeholder:text-[#6B7280] focus:border-[#080D69]"
        />
      </div>
      <div className="relative">
        <select
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value)}
          className="h-8 appearance-none rounded-md border border-[#E5E7EB] bg-white pl-3 pr-8 text-xs font-medium text-[#374151] outline-none hover:bg-gray-50 transition-colors"
        >
          <option value="">All Status</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
          <option value="ARCHIVED">Archived</option>
        </select>
        <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]" />
      </div>
    </>
  );
}
