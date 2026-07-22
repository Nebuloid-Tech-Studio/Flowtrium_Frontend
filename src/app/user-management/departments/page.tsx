"use client";

import { useEffect, useState } from "react";
import DepartmentHeader from "@/components/departments/DepartmentHeader";
import DepartmentStatsCards from "@/components/departments/DepartmentStatsCards";
import DepartmentTable from "@/components/departments/DepartmentTable";
import AddDepartmentModal from "@/components/departments/AddDepartmentModal";
import { useDepartments } from "@/hooks/use-departments";
import { useAppSelector } from "@/lib/store/hooks";
import { decodeAccessToken } from "@/lib/utils";

export default function DepartmentsPage() {
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editDepartmentId, setEditDepartmentId] = useState<number | null>(null);
  const {
    departments,
    loading,
    error,
    page,
    totalPages,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    totalDepartments,
    totalEmployees,
    totalHeads,
    totalActiveProjects,
    avgPerformance,
    setPage,
    refetch,
  } = useDepartments();

  const reduxRole = useAppSelector((state) => state.auth.user?.role);
  const [tokenRole, setTokenRole] = useState<string | undefined>(undefined);
  const userRole = reduxRole || tokenRole;

  useEffect(() => {
    setTokenRole(decodeAccessToken()?.role);
  }, []);

  const canCreate = userRole === "OWNER" || userRole === "ADMIN";

  if (error === "ACCESS_DENIED") {
    return (
      <div className="space-y-[16px]">
        <DepartmentHeader
          onAddDepartment={() => {
            setModalMode("create");
            setEditDepartmentId(null);
            setShowModal(true);
          }}
          canCreate={canCreate}
        />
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
              You don&apos;t have permission to view departments. Contact
              your administrator for access.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-[16px]">
      <DepartmentHeader
        onAddDepartment={() => {
          setModalMode("create");
          setEditDepartmentId(null);
          setShowModal(true);
        }}
        canCreate={canCreate}
      />
      <DepartmentStatsCards
        totalDepartments={totalDepartments}
        totalEmployees={totalEmployees}
        totalHeads={totalHeads}
        totalActiveProjects={totalActiveProjects}
        avgPerformance={avgPerformance}
        loading={loading}
      />
      <DepartmentTable
        departments={departments}
        loading={loading}
        error={error}
        page={page}
        totalPages={totalPages}
        total={totalDepartments}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        onPageChange={setPage}
        onRetry={refetch}
        onEdit={(dept) => {
          setModalMode("edit");
          setEditDepartmentId(dept.id);
          setShowModal(true);
        }}
        canEdit={canCreate}
        canDelete={userRole === "OWNER"}
      />
      <AddDepartmentModal
        open={showModal}
        mode={modalMode}
        departmentId={editDepartmentId}
        onClose={() => {
          setShowModal(false);
          setEditDepartmentId(null);
        }}
        onSaved={refetch}
      />
    </div>
  );
}
