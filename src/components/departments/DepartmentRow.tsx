"use client";

import type { Department } from "@/types/department";
import { ClipboardCheck, Pencil, Trash2, MoreHorizontal } from "lucide-react";

const deptIconColors: Record<string, { bg: string; text: string }> = {
  ENG: { bg: "bg-[#8B5CF61A]", text: "text-[#8B5CF6]" },
  DES: { bg: "bg-[#A855F71A]", text: "text-[#A855F7]" },
  MKT: { bg: "bg-[#EF44441A]", text: "text-[#EF4444]" },
  HR: { bg: "bg-[#F973161A]", text: "text-[#F97316]" },
  SAL: { bg: "bg-[#22C55E1A]", text: "text-[#22C55E]" },
};

const avatarColors = [
  "#3B82F6",
  "#EF4444",
  "#8B5CF6",
  "#F59E0B",
  "#22C55E",
  "#EC4899",
  "#14B8A6",
  "#6366F1",
];

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

interface DepartmentRowProps {
  department: Department;
  index: number;
  onView?: (dept: Department) => void;
  onEdit?: (dept: Department) => void;
  onDelete?: (dept: Department) => void;
  canEdit?: boolean;
  canDelete?: boolean;
}

export default function DepartmentRow({
  department,
  index,
  onView,
  onEdit,
  onDelete,
  canEdit = true,
  canDelete = true,
}: DepartmentRowProps) {
  const deptColor = deptIconColors[department.code] || {
    bg: "bg-[#6B72801A]",
    text: "text-[#6B7280]",
  };

  const initials = department.headOfDepartment
    ? getInitials(department.headOfDepartment.name)
    : "—";
  const headColorIdx = department.headOfDepartment
    ? department.headOfDepartment.name.charCodeAt(0) % avatarColors.length
    : 0;

  const perf = department.stats.performance;
  const circumference = 2 * Math.PI * 18;
  const offset = circumference - (perf / 100) * circumference;
  const perfColor =
    perf >= 80 ? "#22C55E" : perf >= 50 ? "#F59E0B" : "#EF4444";

  return (
    <tr
      className={`h-[70px] border-b border-[#E5E7EB]/50 last:border-b-0 transition-colors hover:bg-[#d0dfff] ${
        index % 2 === 0 ? "bg-white" : "bg-[#EDF2FF]"
      }`}
    >
      {/* Department */}
      <td className="px-4 py-0">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${deptColor.bg}`}
          >
            <span className={`text-[14px] font-bold ${deptColor.text}`}>
              {department.code}
            </span>
          </div>
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-[#111827] truncate">
              {department.name}
            </p>
            <p className="text-[11px] text-[#9CA3AF] truncate">
              Core Department
            </p>
          </div>
        </div>
      </td>

      {/* Head Of Department */}
      <td className="px-4 py-0">
        {department.headOfDepartment ? (
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white"
              style={{ backgroundColor: avatarColors[headColorIdx] }}
            >
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-[13px] font-medium text-[#111827] truncate">
                {department.headOfDepartment.name}
              </p>
              <p className="text-[11px] text-[#9CA3AF] truncate">
                {department.headOfDepartment.email}
              </p>
            </div>
          </div>
        ) : (
          <span className="text-[13px] text-[#9CA3AF]">—</span>
        )}
      </td>

      {/* Employees */}
      <td className="px-4 py-0">
        <span className="text-[13px] font-medium text-[#374151]">
          {department.stats.employees}
        </span>
      </td>

      {/* Active Projects */}
      <td className="px-4 py-0">
        <span className="text-[13px] font-medium text-[#374151]">
          {department.stats.activeProjects}
        </span>
      </td>

      {/* Performance */}
      <td className="px-4 py-0">
        <div className="flex items-center gap-2">
          <svg width="36" height="36" viewBox="0 0 40 40" className="shrink-0">
            <circle
              cx="20"
              cy="20"
              r="18"
              fill="none"
              stroke="#E5E7EB"
              strokeWidth="3"
            />
            <circle
              cx="20"
              cy="20"
              r="18"
              fill="none"
              stroke={perfColor}
              strokeWidth="3"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              transform="rotate(-90 20 20)"
            />
          </svg>
          <span className="text-[12px] font-semibold text-[#374151]">
            {perf}%
          </span>
        </div>
      </td>

      {/* Status */}
      <td className="px-4 py-0">
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-medium ${
            department.status === "ACTIVE"
              ? "bg-[#22C55E1A] text-[#22C55E]"
              : department.status === "INACTIVE"
                ? "bg-[#6B72801A] text-[#6B7280]"
                : "bg-[#F59E0B1A] text-[#F59E0B]"
          }`}
        >
          {department.status === "ACTIVE"
            ? "Active"
            : department.status === "INACTIVE"
              ? "Inactive"
              : "Archived"}
        </span>
      </td>

      {/* Action */}
      <td className="px-4 py-0">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onView?.(department)}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-[#F9FAFB] transition-colors"
            title="Review"
          >
            <ClipboardCheck className="h-3.5 w-3.5" />
          </button>
          {canEdit && (
            <button
              type="button"
              onClick={() => onEdit?.(department)}
              className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-[#F9FAFB] transition-colors"
              title="Edit"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          )}
          {canDelete && (
            <button
              type="button"
              onClick={() => onDelete?.(department)}
              className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-[#F9FAFB] transition-colors"
              title="Delete"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-[#F9FAFB] transition-colors"
            title="More"
          >
            <MoreHorizontal className="h-3.5 w-3.5" />
          </button>
        </div>
      </td>
    </tr>
  );
}
