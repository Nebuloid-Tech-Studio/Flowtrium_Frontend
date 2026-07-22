"use client";

import { useState } from "react";
import UsersAlertBanner from "@/components/users/UsersAlertBanner";
import UsersDataTable from "@/components/users/UsersDataTable";
import UsersHeader from "@/components/users/UsersHeader";
import UsersStatsCards from "@/components/users/UsersStatsCards";
import AddUserModal from "@/components/users/AddUserModal";
import { useUsers } from "@/hooks/use-users";

export default function UsersPage() {
  const [showAddModal, setShowAddModal] = useState(false);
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
        <UsersHeader onAddUser={() => setShowAddModal(true)} />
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
      <UsersHeader onAddUser={() => setShowAddModal(true)} />
      <UsersAlertBanner />
      <UsersStatsCards
        totalUsers={totalUsers}
        admins={admins}
        managers={managers}
        employees={employees}
        freelancers={freelancers}
        loading={loading}
      />
      <UsersDataTable
        users={users}
        loading={loading}
        error={error}
        page={page}
        totalPages={totalPages}
        search={search}
        roleFilter={roleFilter}
        statusFilter={statusFilter}
        onSearchChange={setSearch}
        onRoleChange={setRoleFilter}
        onStatusChange={setStatusFilter}
        onPageChange={setPage}
        onRetry={refetch}
        total={totalUsers}
      />
      <AddUserModal
        open={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          refetch();
        }}
      />
    </div>
  );
}
