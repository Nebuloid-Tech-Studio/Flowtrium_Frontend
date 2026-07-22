"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { ProjectStatus } from "@/types/project-status";

interface ProjectStatusRowProps {
  status: ProjectStatus;
  index: number;
  onEdit?: (status: ProjectStatus) => void;
  canEdit?: boolean;
}

export default function ProjectStatusRow({
  status,
  index,
  onEdit,
  canEdit = true,
}: ProjectStatusRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: status.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : undefined,
    opacity: isDragging ? 0.8 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex h-[52px] items-center gap-3 border-b border-[#E5E7EB]/50 last:border-b-0 transition-colors hover:bg-[#d0dfff] ${
        index % 2 === 0 ? "bg-white" : "bg-[#EDF2FF]"
      }`}
    >
      {/* Drag Handle */}
      <button
        type="button"
        className="flex h-8 w-8 shrink-0 cursor-grab items-center justify-center text-[#9CA3AF] hover:text-[#6B7280] active:cursor-grabbing"
        {...attributes}
        {...listeners}
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
          <circle cx="9" cy="6" r="1.5" />
          <circle cx="15" cy="6" r="1.5" />
          <circle cx="9" cy="12" r="1.5" />
          <circle cx="15" cy="12" r="1.5" />
          <circle cx="9" cy="18" r="1.5" />
          <circle cx="15" cy="18" r="1.5" />
        </svg>
      </button>

      {/* Color Dot */}
      <div
        className="h-3 w-3 shrink-0 rounded-full"
        style={{ backgroundColor: status.color }}
      />

      {/* Status Name + Description */}
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-semibold text-[#111827] leading-tight">
          {status.name}
        </p>
        <p className="text-[12px] text-[#9CA3AF] leading-tight mt-0.5">
          {status.description || "—"}
        </p>
      </div>

      {/* Edit Button */}
      {canEdit && (
        <button
          type="button"
          onClick={() => onEdit?.(status)}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-[#F9FAFB] transition-colors"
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
    </div>
  );
}
