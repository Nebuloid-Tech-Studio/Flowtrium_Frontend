"use client";

import {
  AlertCircle,
  ChevronDown,
  Download,
  RefreshCw,
  LayoutGrid,
  List,
} from "lucide-react";
import ProjectsPagination from "@/components/projects/ProjectsPagination";
import type { Department } from "@/types/department";
import DepartmentRow from "./DepartmentRow";
import DepartmentSkeleton from "./DepartmentSkeleton";
import DepartmentEmpty from "./DepartmentEmpty";

interface DepartmentTableProps {
  departments: Department[];
  loading: boolean;
  error: string | null;
  page: number;
  totalPages: number;
  total: number;
  statusFilter: string;
  onStatusChange: (status: string) => void;
  onPageChange: (page: number) => void;
  onRetry: () => void;
  onEdit?: (dept: Department) => void;
  onDelete?: (dept: Department) => void;
  canEdit?: boolean;
  canDelete?: boolean;
}

export default function DepartmentTable({
  departments,
  loading,
  error,
  page,
  totalPages,
  total,
  statusFilter,
  onStatusChange,
  onPageChange,
  onRetry,
  onEdit,
  onDelete,
  canEdit = true,
  canDelete = true,
}: DepartmentTableProps) {
  function renderBody() {
    if (loading) {
      return <DepartmentSkeleton />;
    }

    if (error && error !== "ACCESS_DENIED") {
      return (
        <tr>
          <td colSpan={9} className="h-32 text-center text-sm text-[#6B7280]">
            <div className="flex flex-col items-center justify-center gap-2">
              <AlertCircle className="h-8 w-8 text-[#EF4444]" />
              <p className="text-sm font-medium text-[#EF4444]">{error}</p>
              <p className="text-xs text-[#9CA3AF]">Please try again.</p>
              <button
                type="button"
                onClick={onRetry}
                className="mt-1 inline-flex items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#374151] hover:bg-gray-50 transition-colors"
              >
                <RefreshCw className="h-3 w-3" />
                Retry
              </button>
            </div>
          </td>
        </tr>
      );
    }

    if (departments.length === 0) {
      return <DepartmentEmpty />;
    }

    return departments.map((dept, index) => (
      <DepartmentRow key={dept.id} department={dept} index={index} onEdit={onEdit} onDelete={onDelete} canEdit={canEdit} canDelete={canDelete} />
    ));
  }

  const from = total === 0 ? 0 : (page - 1) * 10 + 1;
  const to = Math.min(page * 10, total);

  return (
    <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.05)]">
      {/* Toolbar */}
      <div className="flex h-[52px] items-center justify-between border-b border-[#E5E7EB] px-5">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              className="h-[14px] w-[14px] rounded border-[#D9DBEA]"
            />
            <span className="text-[13px] text-[#6B7280]">0 selected</span>
          </div>
          <button
            type="button"
            className="flex h-8 items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#374151] hover:bg-gray-50 transition-colors"
          >
            Bulk Action
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => onStatusChange(e.target.value)}
              className="h-8 appearance-none rounded-md border border-[#E5E7EB] bg-white pl-3 pr-8 text-xs font-medium text-[#374151] outline-none hover:bg-gray-50 transition-colors"
            >
              <option value="">Sort by Name (A-Z)</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="ARCHIVED">Archived</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]" />
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-gray-50 transition-colors"
              title="Grid view"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#030526] hover:bg-gray-50 transition-colors"
              title="List view"
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
          <button
            type="button"
            className="flex h-8 items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#374151] hover:bg-gray-50 transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            Export
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-[#F9FAFB]">
              <th className="w-12 px-3 py-3">
                <input
                  type="checkbox"
                  className="h-[14px] w-[14px] rounded border-[#D9DBEA]"
                />
              </th>
              <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                Department
              </th>
              <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                Head Of Department
              </th>
              <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                Employees
              </th>
              <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                Managers
              </th>
              <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                Active Projects
              </th>
              <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                Performance
              </th>
              <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                Status
              </th>
              <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                Action
              </th>
            </tr>
          </thead>
          <tbody>{renderBody()}</tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-[#E5E7EB] px-5 py-3">
        <p className="text-[12px] text-[#6B7280]">
          Showing {from} to {to} of {total} departments
        </p>
        {!loading && !error && (
          <ProjectsPagination
            page={page}
            totalPages={totalPages}
            onPageChange={onPageChange}
          />
        )}
      </div>
    </div>
  );
}
