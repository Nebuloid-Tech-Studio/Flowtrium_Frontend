"use client";

import { AlertCircle, RefreshCw } from "lucide-react";
import type { Module, UpdatePermission } from "../types/permission";
import type { Role } from "../types/role";
import PermissionHeader from "./PermissionHeader";
import PermissionMatrix from "./PermissionMatrix";
import { PermissionAccordionSkeleton } from "./PermissionSkeleton";

export default function PermissionCard({
  roleData,
  modules,
  loading,
  error,
  editingModuleId,
  isSaving,
  canAddRole,
  onRetry,
  onEdit,
  onDelete,
  onSave,
  onCancelEdit,
  onAddRole,
  readOnly = false,
}: {
  roleData: Role | null;
  modules: Module[];
  loading: boolean;
  error: string | null;
  editingModuleId: string | null;
  isSaving: boolean;
  canAddRole: boolean;
  onRetry: () => void;
  onEdit: (moduleId: string) => void;
  onDelete?: (moduleId: string) => void;
  onSave: (moduleId: string, permissions: UpdatePermission[]) => void;
  onCancelEdit: () => void;
  onAddRole?: () => void;
  /** Built-in roles are shared by every organization, so their permissions are shown, not edited. */
  readOnly?: boolean;
}) {
  const cardClasses = "flex-1 rounded-xl border border-[#E5E7EB] bg-white";

  if (loading) {
    return (
      <div className={`${cardClasses} p-6`}>
        <PermissionAccordionSkeleton />
      </div>
    );
  }

  if (error) {
    const is403 =
      error.includes("403") ||
      error.includes("Forbidden") ||
      error.includes("Access Denied");
    const is404 = error.includes("404");

    if (is403) {
      return (
        <div className={`${cardClasses} p-6`}>
          <div className="flex flex-col items-center gap-4 text-center py-10">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FEF2F2]">
              <AlertCircle className="h-7 w-7 text-[#EF4444]" />
            </div>
            <div>
              <h3 className="text-[16px] font-semibold text-[#111827]">
                Access Denied
              </h3>
              <p className="mt-1 max-w-sm text-[13px] text-[#6B7280]">
                Permissions are managed by your organization. You currently have
                access only to resources assigned to your account.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="inline-flex h-9 items-center rounded-lg bg-[#030526] px-[18px] text-[13px] font-medium text-white transition-colors hover:bg-[#1a1d30]"
              >
                Contact Administrator
              </button>
              <button
                type="button"
                className="inline-flex h-9 items-center rounded-lg border border-[#D9DBEA] bg-white px-[18px] text-[13px] font-medium text-[#5F6799] transition-colors hover:bg-gray-50"
              >
                View My Projects
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className={`${cardClasses} p-6`}>
        <div className="flex flex-col items-center gap-2 py-12">
          <AlertCircle className="h-8 w-8 text-[#EF4444]" />
          <p className="text-sm font-medium text-[#EF4444]">
            {is404 ? "Role not found." : error}
          </p>
          <p className="text-xs text-[#9CA3AF]">
            {is404
              ? "The requested role does not exist."
              : "Please try again."}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-2 inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D9DBEA] bg-white px-4 text-[13px] font-medium text-[#374151] transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:ring-offset-1"
          >
            <RefreshCw className="h-3 w-3" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!roleData) {
    return <div className={cardClasses} />;
  }

  return (
    <div className={`${cardClasses} p-6`}>
      <PermissionHeader
        roleName={roleData.name}
        roleDescription={roleData.description}
        canAddRole={canAddRole}
        onAddRole={onAddRole}
      />
      {readOnly && (
        <p className="mb-4 rounded-lg bg-[#F6F7FB] px-3 py-2 text-[12px] text-[#5F6799]">
          {roleData.name} is a built-in role shared by every workspace, so its permissions can&apos;t be
          changed here. To give someone different access, add a custom role and assign it to them.
        </p>
      )}
      <PermissionMatrix
        modules={modules}
        editingModuleId={editingModuleId}
        loading={false}
        onEdit={readOnly ? undefined : onEdit}
        onDelete={onDelete}
        onSave={onSave}
        onCancelEdit={onCancelEdit}
        isSaving={isSaving}
      />
    </div>
  );
}
