"use client";

import type { ProjectTemplate } from "@/types/project-template";

const categoryColors: Record<string, { bg: string; text: string }> = {
  WEB_DEVELOPMENT: { bg: "bg-[#3B82F61A]", text: "text-[#3B82F6]" },
  MOBILE_APP: { bg: "bg-[#8B5CF61A]", text: "text-[#8B5CF6]" },
  MARKETING: { bg: "bg-[#EF44441A]", text: "text-[#EF4444]" },
  UI_UX: { bg: "bg-[#F973161A]", text: "text-[#F97316]" },
  CUSTOM: { bg: "bg-[#6B72801A]", text: "text-[#6B7280]" },
};

const categoryLabels: Record<string, string> = {
  WEB_DEVELOPMENT: "Web Dev",
  MOBILE_APP: "Mobile",
  MARKETING: "Marketing",
  UI_UX: "UI/UX",
  CUSTOM: "Custom",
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

interface ProjectTemplateRowProps {
  template: ProjectTemplate;
  index: number;
  onEdit?: (template: ProjectTemplate) => void;
  onDelete?: (template: ProjectTemplate) => void;
  canEdit?: boolean;
  canDelete?: boolean;
}

export default function ProjectTemplateRow({
  template,
  index,
  onEdit,
  onDelete,
  canEdit = true,
  canDelete = true,
}: ProjectTemplateRowProps) {
  const catColor = categoryColors[template.category] || categoryColors.CUSTOM;
  const catLabel = categoryLabels[template.category] || template.category;

  const deptName = template.defaultDepartment?.name || "—";

  const creatorName = template.creator?.name || "—";
  const creatorColorIdx =
    (template.creator?.name?.charCodeAt(0) ?? 0) % avatarColors.length;

  const statusColor =
    template.defaultStatus === "ON_TRACK"
      ? "bg-[#22C55E1A] text-[#22C55E]"
      : template.defaultStatus === "AT_RISK"
        ? "bg-[#F59E0B1A] text-[#F59E0B]"
        : "bg-[#6B72801A] text-[#6B7280]";

  const statusLabel =
    template.defaultStatus === "ON_TRACK"
      ? "On Track"
      : template.defaultStatus === "AT_RISK"
        ? "At Risk"
        : "On Hold";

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

      {/* Template Name */}
      <td className="px-4 py-0">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${catColor.bg}`}
          >
            <span className={`text-[11px] font-bold ${catColor.text}`}>
              {catLabel}
            </span>
          </div>
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-[#111827] truncate">
              {template.name}
            </p>
            <p className="text-[11px] text-[#9CA3AF] truncate">
              {catLabel} Template
            </p>
          </div>
        </div>
      </td>

      {/* Description */}
      <td className="px-4 py-0">
        <p className="max-w-[200px] text-[13px] text-[#6B7280] truncate">
          {template.description || "—"}
        </p>
      </td>

      {/* Tasks */}
      <td className="px-4 py-0">
        <div className="flex items-center gap-2">
          <div className="flex -space-x-1">
            {Array.from({ length: Math.min(3, template.taskCount) }).map(
              (_, i) => (
                <div
                  key={i}
                  className="h-6 w-6 rounded-full border-2 border-white"
                  style={{ backgroundColor: avatarColors[i % avatarColors.length] }}
                />
              ),
            )}
          </div>
          <span className="text-[12px] font-medium text-[#374151]">
            {template.taskCount}
          </span>
        </div>
      </td>

      {/* Department */}
      <td className="px-4 py-0">
        <span className="text-[13px] text-[#374151]">{deptName}</span>
      </td>

      {/* Status */}
      <td className="px-4 py-0">
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-medium ${statusColor}`}
        >
          {statusLabel}
        </span>
      </td>

      {/* Actions */}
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
              onClick={() => onEdit?.(template)}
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
              onClick={() => onDelete?.(template)}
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
        </div>
      </td>
    </tr>
  );
}
