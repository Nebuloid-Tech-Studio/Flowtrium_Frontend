"use client";

import { Building2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import PageHeader from "@/components/navigation/PageHeader";
import { decodeAccessToken } from "@/lib/utils";
import { useAppSelector } from "@/lib/store/hooks";
import PermissionCard from "../components/PermissionCard";
import PermissionEmpty from "../components/PermissionEmpty";
import { RoleListSkeleton } from "../components/PermissionSkeleton";
import RoleList from "../components/RoleList";
import { useRolePermissions } from "../hooks/useRolePermissions";
import { useRoles } from "../hooks/useRoles";
import { useUpdatePermissions } from "../hooks/useUpdatePermissions";
import type { UpdatePermission } from "../types/permission";
import type { Role } from "../types/role";

export default function UsersPermissionsPage() {
  const currentUserRole = useAppSelector((state) => state.auth.user?.role);
  const [tokenRole, setTokenRole] = useState<string | undefined>();
  useEffect(() => { setTokenRole(decodeAccessToken()?.role); }, []);
  const canAddRole = (currentUserRole ?? tokenRole) === "OWNER";

  const {
    roles,
    isLoading: rolesLoading,
    error: rolesError,
    refetch: refetchRoles,
  } = useRoles();

  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [editingModuleId, setEditingModuleId] = useState<string | null>(null);

  useEffect(() => {
    if (roles.length > 0 && !selectedRole) {
      setSelectedRole(roles[0]);
    }
  }, [roles, selectedRole]);

  const {
    role: permissionsRole,
    modules,
    isLoading: permissionsLoading,
    error: permissionsError,
    refetch: refetchPermissions,
  } = useRolePermissions(selectedRole?.id ?? null);

  const {
    save: savePermissions,
    isSaving,
    saveError,
    resetSave,
  } = useUpdatePermissions(selectedRole?.id ?? null);

  const errorMessage = useMemo(() => {
    if (rolesError) {
      const msg =
        (rolesError as { message?: string }).message || "Unable to load roles.";
      if (
        msg.includes("403") ||
        msg.includes("Forbidden") ||
        msg.includes("Access Denied")
      ) {
        return msg;
      }
    }
    if (permissionsError) {
      return (
        (permissionsError as { message?: string }).message ||
        "Unable to load permissions."
      );
    }
    return null;
  }, [rolesError, permissionsError]);

  function handleSelectRole(role: Role) {
    setSelectedRole(role);
    setEditingModuleId(null);
    resetSave();
  }

  function handleEditModule(moduleId: string) {
    setEditingModuleId(moduleId);
  }

  function handleCancelEdit() {
    setEditingModuleId(null);
  }

  async function handleSaveModule(moduleId: string, perms: UpdatePermission[]) {
    resetSave();
    try {
      await savePermissions({ permissions: perms });
      setEditingModuleId(null);
    } catch {
      // error handled via saveError
    }
  }

  function renderSidebar() {
    return (
      <div className="h-fit w-[240px] shrink-0 rounded-xl border border-[#E5E7EB] bg-white p-3">
        <div className="mb-3 flex h-10 items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF2FF]">
            <Building2
              className="h-[18px] w-[18px] text-[#4F46E5]"
              strokeWidth={1.8}
            />
          </div>
          <span className="text-[13px] font-semibold text-[#111827]">
            Users &amp; Permissions
          </span>
        </div>
        {rolesLoading ? (
          <RoleListSkeleton />
        ) : (
          <RoleList
            roles={roles}
            selectedRoleId={selectedRole?.id ?? null}
            onSelect={handleSelectRole}
            loading={false}
          />
        )}
      </div>
    );
  }

  function renderPageHeader() {
    return (
      <PageHeader
        breadcrumbs={[{ label: "Settings", href: "/settings" }]}
        title="Users & Permissions"
        subtitle="Edit role permissions across this workspace. Individual user overrides take precedence."
      />
    );
  }

  const show403 =
    rolesError &&
    ((rolesError as { message?: string }).message || "").includes("403");

  if (show403) {
    return (
      <div className="space-y-5">
        {renderPageHeader()}
        <div className="flex gap-4">
          {renderSidebar()}
          <PermissionCard
            roleData={null}
            modules={[]}
            loading={false}
            error={
              (rolesError as { message?: string }).message || "Access Denied"
            }
            editingModuleId={null}
            isSaving={false}
            canAddRole={false}
            onRetry={() => refetchRoles()}
            onEdit={() => {}}
            onSave={() => {}}
            onCancelEdit={() => {}}
          />
        </div>
      </div>
    );
  }

  if (!selectedRole && !rolesLoading) {
    return (
      <div className="space-y-5">
        {renderPageHeader()}
        <div className="flex gap-4">
          {renderSidebar()}
          <div className="flex-1 rounded-xl border border-[#E5E7EB] bg-white">
            <PermissionEmpty />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {renderPageHeader()}

      <div className="flex gap-4">
        {renderSidebar()}

        <PermissionCard
          roleData={permissionsRole}
          modules={modules}
          loading={permissionsLoading}
          error={errorMessage}
          editingModuleId={editingModuleId}
          isSaving={isSaving}
          canAddRole={canAddRole}
          onRetry={() => refetchPermissions()}
          onEdit={handleEditModule}
          onSave={handleSaveModule}
          onCancelEdit={handleCancelEdit}
          readOnly={!canAddRole}
        />
      </div>

      {saveError && (
        <div className="fixed bottom-4 right-4 z-50 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 shadow-lg">
          <p className="text-[12px] font-medium text-[#EF4444]">
            {(saveError as { message?: string }).message ||
              "Failed to save permissions."}
          </p>
        </div>
      )}
    </div>
  );
}
