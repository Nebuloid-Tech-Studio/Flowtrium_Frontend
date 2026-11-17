"use client";

import { useEffect, useState } from "react";
import { InviteMemberModal, PendingInvitationsCard } from "@/components/users/InviteMembers";
import UserFormModal from "@/components/users/UserFormModal";
import UserPermissionsDialog from "@/components/users/UserPermissionsDialog";
import UsersAlertBanner from "@/components/users/UsersAlertBanner";
import UsersDataTable from "@/components/users/UsersDataTable";
import UsersHeader from "@/components/users/UsersHeader";
import UsersStatsCards from "@/components/users/UsersStatsCards";
import DeleteConfirmationModal from "@/components/shared/DeleteConfirmationModal";
import { useDeleteUser } from "@/hooks/use-delete-user";
import { useRoleOptions } from "@/hooks/use-role-options";
import { useUsers } from "@/hooks/use-users";
import { decodeAccessToken } from "@/lib/utils";
import { sendUserPasswordReset } from "@/services/user.service";
import type { User } from "@/types/user";

export default function UsersPage() {
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editUser, setEditUser] = useState<User | null>(null);
  const [permissionsUser, setPermissionsUser] = useState<User | null>(null);
  const [deleteUserTarget, setDeleteUserTarget] = useState<User | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [invitesVersion, setInvitesVersion] = useState(0);
  const [isOwner, setIsOwner] = useState(false);
  const roleOptions = useRoleOptions();
  const [isManager, setIsManager] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(
    null,
  );

  // Read after mount: the token is in localStorage, which the server render can't see.
  useEffect(() => {
    const token = decodeAccessToken();
    setIsOwner(token?.role === "OWNER");
    setIsManager(token?.role === "MANAGER");
    setCurrentUserId(token?.userId ?? null);
  }, []);

  // Owners manage Managers and staff; Managers manage staff only. Nobody manages an Owner
  // or themselves. The server enforces the same rule.
  function canManage(user: User): boolean {
    const roleName = (user.role?.name ?? "").toLowerCase();
    if (Number(user.id) === currentUserId || roleName === "owner") return false;
    if (isOwner) return true;
    return isManager && roleName !== "manager";
  }

  async function handleResetPassword(user: User) {
    if (
      !window.confirm(
        `Send ${user.name} an email with a link to choose a new password?`,
      )
    ) {
      return;
    }
    setNotice(null);
    try {
      const res = await sendUserPasswordReset(Number(user.id));
      setNotice({ ok: true, text: res.message });
    } catch (err) {
      const e = err as { message?: string; errors?: string[] };
      setNotice({
        ok: false,
        text: e?.errors?.[0] || e?.message || "Failed to send the reset link.",
      });
    }
  }
  const {
    remove,
    isDeleting,
    error: deleteError,
    resetError,
  } = useDeleteUser();
  const {
    users,
    loading,
    error,
    page,
    totalPages,
    search,
    setSearch,
    roleFilter,
    setRoleFilter,
    departmentFilter,
    setDepartmentFilter,
    statusFilter,
    setStatusFilter,
    totalUsers,
    admins,
    managers,
    employees,
    freelancers,
    setPage,
    refetch,
  } = useUsers();

  if (error === "ACCESS_DENIED") {
    return (
      <div className="space-y-[16px]">
        <UsersHeader />
        <div className="flex h-[400px] items-center justify-center rounded-xl border border-[#E5E7EB] bg-white">
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FEF2F2]">
              <svg
                className="h-7 w-7 text-[#EF4444]"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z"
                />
              </svg>
            </div>
            <h3 className="text-[16px] font-semibold text-[#111827]">
              Access Denied
            </h3>
            <p className="max-w-sm text-[13px] text-[#6B7280]">
              You don&apos;t have permission to view user management. Contact
              your administrator for access.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-[16px]">
      <UsersHeader
        onInvite={() => setInviteOpen(true)}
      />

      <PendingInvitationsCard key={invitesVersion} />

      {notice && (
        <div
          className={`rounded-lg border px-4 py-3 text-[13px] font-medium ${
            notice.ok
              ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
              : "border-[#FECACA] bg-[#FEF2F2] text-[#DC2626]"
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* <UsersStatsCards
        totalUsers={totalUsers}
        admins={admins}
        managers={managers}
        employees={employees}
        freelancers={freelancers}
        loading={loading}
      /> */}
      <UsersDataTable
        users={users}
        loading={loading}
        error={error}
        page={page}
        totalPages={totalPages}
        search={search}
        roleFilter={roleFilter}
        roleOptions={roleOptions}
        departmentFilter={departmentFilter}
        statusFilter={statusFilter}
        onSearchChange={setSearch}
        onRoleChange={setRoleFilter}
        onDepartmentChange={setDepartmentFilter}
        onStatusChange={setStatusFilter}
        onPageChange={setPage}
        onRetry={refetch}
        showRoleFilter={isOwner}
        onEdit={
          isOwner
            ? (user) => {
                setModalMode("edit");
                setEditUser(user);
                setShowModal(true);
              }
            : undefined
        }
        onDelete={
          isOwner || isManager ? (user) => setDeleteUserTarget(user) : undefined
        }
        onResetPassword={isOwner || isManager ? handleResetPassword : undefined}
        canManage={canManage}
        onPermissions={isOwner ? setPermissionsUser : undefined}
        total={totalUsers}
      />
      <UserFormModal
        open={showModal}
        mode={modalMode}
        user={editUser}
        onClose={() => {
          setShowModal(false);
          setEditUser(null);
          refetch();
        }}
      />
      {permissionsUser && <UserPermissionsDialog key={permissionsUser.id} user={permissionsUser} onClose={() => setPermissionsUser(null)} />}
      <InviteMemberModal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        onInvited={() => setInvitesVersion((v) => v + 1)}
      />
      <DeleteConfirmationModal
        open={deleteUserTarget !== null}
        title="Delete User?"
        description={`Are you sure you want to delete this "${deleteUserTarget?.name}"? This action cannot be undone.`}
        warningItems={[
          "Remove the user and their sign-in",
          "Move their projects and tasks to you",
        ]}
        confirmText="Delete User"
        confirmLoadingText="Deleting..."
        isLoading={isDeleting}
        error={deleteError}
        onConfirm={async () => {
          if (!deleteUserTarget) return;
          const success = await remove(Number(deleteUserTarget.id));
          if (success) {
            setDeleteUserTarget(null);
            refetch();
          }
        }}
        onCancel={() => {
          if (!isDeleting) {
            setDeleteUserTarget(null);
          }
        }}
        onResetError={resetError}
      />
    </div>
  );
}
