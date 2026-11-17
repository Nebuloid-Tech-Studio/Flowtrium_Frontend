"use client";

import {
  BadgeCheck,
  BarChart3,
  Bell,
  Building2,
  ChevronDown,
  FileText,
  FolderKanban,
  History,
  LineChart,
  ListChecks,
  Settings,
  Edit3,
  Trash2,
  TrendingUp,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import type { Module, UpdatePermission } from "../types/permission";
import PermissionActionRow from "./PermissionActionRow";
import PermissionEditPanel from "./PermissionEditPanel";

const GRID_COLS = "grid grid-cols-[minmax(280px,1fr)_110px_110px_140px_110px]";

const MODULE_ICONS: Record<string, LucideIcon> = {
  Users,
  Projects: FolderKanban,
  Tasks: ListChecks,
  Approvals: BadgeCheck,
  Departments: Building2,
  "Files & Assets": FileText,
  Notifications: Bell,
  Reports: BarChart3,
  "Activity Logs": History,
  Analytics: LineChart,
  Settings,
};

export default function PermissionAccordion({
  module,
  editingModuleId,
  onEdit,
  onDelete,
  onSave,
  onCancelEdit,
  isSaving,
}: {
  module: Module;
  editingModuleId: string | null;
  /** Left out for read-only roles: no edit button is shown. */
  onEdit?: (moduleId: string) => void;
  onDelete?: (moduleId: string) => void;
  onSave: (moduleId: string, permissions: UpdatePermission[]) => void;
  onCancelEdit: () => void;
  isSaving?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const isEditing = editingModuleId === module.id;
  const Icon = MODULE_ICONS[module.module] ?? Settings;

  function handleToggle() {
    if (!isEditing) {
      setOpen((prev) => !prev);
    }
  }

  function handleEditClick(e: React.MouseEvent) {
    e.stopPropagation();
    if (!open) setOpen(true);
    onEdit?.(module.id);
  }

  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-200">
      <div
        className={cn(
          `${GRID_COLS} items-center h-11 px-4 transition-all duration-150`,
          !isEditing && "cursor-pointer",
        )}
        onClick={handleToggle}
      >
        <div className="flex items-center gap-3">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EEF2FF]">
            <Icon className="h-4 w-4 text-[#4F46E5]" strokeWidth={1.8} />
          </span>
          <span className="text-[13px] font-semibold text-[#111827]">
            {module.module}
          </span>
        </div>

        <div />
        <div />

        <div className="flex items-center justify-center gap-1 text-[12px] text-[#64748B]">
          <span className="leading-none">Permission</span>
          <ChevronDown
            className={cn(
              "h-3.5 w-3.5 transition-transform duration-200 ease-in-out",
              open && "rotate-180",
            )}
          />
        </div>

        <div className="flex items-center justify-center gap-1">
          {onEdit && (
            <button
              type="button"
              onClick={handleEditClick}
              aria-label={`Edit ${module.module} permissions`}
              disabled={isSaving}
              className="flex h-8 items-center justify-center gap-1.5 rounded-lg border border-[#D9DBEA] px-2 text-xs text-[#4F46E5] transition-all duration-150 hover:bg-[#F4F7FD] focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:ring-offset-1 disabled:opacity-50"
            >
              <Edit3 className="h-3.5 w-3.5" strokeWidth={1.8} />
              Edit
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(module.id);
              }}
              aria-label="Delete role"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-[#94A3B8] transition-all duration-150 hover:bg-[#FEF2F2] hover:text-[#EF4444] focus:outline-none focus:ring-2 focus:ring-[#EF4444] focus:ring-offset-1"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.8} />
            </button>
          )}
        </div>
      </div>

      <div
        className={cn(
          "overflow-hidden transition-all duration-200 ease-in-out",
          open ? "max-h-[2000px]" : "max-h-0",
        )}
      >
        <div className="border-t border-[#E5E7EB] pt-3 pb-1 px-0">
          {module.permissions.length === 0 ? (
            <p className="py-6 text-center text-[12px] text-[#94A3B8]">
              No permissions in this module.
            </p>
          ) : isEditing ? (
            <PermissionEditPanel
              module={module}
              onSave={(permissions) =>
                onSave(module.id, permissions)
              }
              onCancel={onCancelEdit}
              isSaving={isSaving}
            />
          ) : (
            <div>
              {module.permissions.map((permission) => (
                <PermissionActionRow
                  key={permission.permissionId}
                  permission={permission}
                  value={permission.accessLevel}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
