"use client";

import type { Department } from "@/types/department";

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
  onEdit?: (dept: Department) => void;
  onDelete?: (dept: Department) => void;
  canEdit?: boolean;
  canDelete?: boolean;
}

export default function DepartmentRow({
  department,
  index,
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
      {/* Checkbox */}
      <td className="px-4 py-0">
        <input
          type="checkbox"
          className="h-[14px] w-[14px] rounded border-[#D9DBEA]"
        />
      </td>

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

      {/* Managers */}
      <td className="px-4 py-0">
        <span className="text-[13px] font-medium text-[#374151]">
          {department.stats.managers}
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
            className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-[#F9FAFB] transition-colors"
            title="View"
          >
            <svg
              className="h-3.5 w-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
              />
            </svg>
          </button>
          {canEdit && (
            <button
              type="button"
              onClick={() => onEdit?.(department)}
              className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-[#F9FAFB] transition-colors"
              title="Edit"
            >
              <svg
                className="h-3.5 w-3.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
            </button>
          )}
          {canDelete && (
            <button
              type="button"
              onClick={() => onDelete?.(department)}
              className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-[#F9FAFB] transition-colors"
              title="Delete"
            >
              <svg
                className="h-3.5 w-3.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
          )}
          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-[#F9FAFB] transition-colors"
            title="More"
          >
            <svg
              className="h-3.5 w-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
              />
            </svg>
          </button>
        </div>
      </td>
    </tr>
  );
}
