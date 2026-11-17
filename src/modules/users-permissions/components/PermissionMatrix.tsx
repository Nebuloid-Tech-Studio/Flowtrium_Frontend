"use client";

import { CheckCircle, Eye, PenSquare, Trash2 } from "lucide-react";
import type { Module, UpdatePermission } from "../types/permission";
import PermissionAccordion from "./PermissionAccordion";
import PermissionEmpty from "./PermissionEmpty";
import { PermissionAccordionSkeleton } from "./PermissionSkeleton";

const GRID_COLS = "grid grid-cols-[minmax(280px,1fr)_110px_110px_140px_110px]";

const HEADER_COLS = [
  { label: "Module", icon: null },
  { label: "Full Access", icon: CheckCircle, color: "#22C55E" },
  { label: "View Only", icon: Eye, color: "#6366F1" },
  { label: "Create / Update", icon: PenSquare, color: "#F97316" },
  { label: "No Access", icon: Trash2, color: "#EF4444" },
];

export default function PermissionMatrix({
  modules,
  editingModuleId,
  loading,
  onEdit,
  onDelete,
  onSave,
  onCancelEdit,
  isSaving,
}: {
  modules: Module[];
  editingModuleId: string | null;
  loading: boolean;
  onEdit?: (moduleId: string) => void;
  onDelete?: (moduleId: string) => void;
  onSave: (moduleId: string, permissions: UpdatePermission[]) => void;
  onCancelEdit: () => void;
  isSaving?: boolean;
}) {
  if (loading) {
    return <PermissionAccordionSkeleton />;
  }

  if (modules.length === 0) {
    return <PermissionEmpty />;
  }

  return (
    <div>
      <div
        className={`${GRID_COLS} items-center h-10 bg-[#EDF3FF] rounded-[10px] px-4`}
      >
        {HEADER_COLS.map((col) => (
          <div
            key={col.label}
            className={`flex items-center gap-2 ${
              col.icon ? "justify-center" : ""
            }`}
          >
            {col.icon && (
              <col.icon
                className="w-4 h-4 shrink-0"
                strokeWidth={2}
                style={{ color: col.color }}
              />
            )}
            <span className="text-[13px] font-semibold text-[#1E293B]">
              {col.label}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-4 space-y-[6px]">
        {modules.map((mod) => (
          <PermissionAccordion
            key={mod.id}
            module={mod}
            editingModuleId={editingModuleId}
            onEdit={onEdit}
            onDelete={onDelete}
            onSave={onSave}
            onCancelEdit={onCancelEdit}
            isSaving={isSaving}
          />
        ))}
      </div>
    </div>
  );
}
