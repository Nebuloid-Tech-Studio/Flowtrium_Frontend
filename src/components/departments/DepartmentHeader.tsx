"use client";

import { Plus } from "lucide-react";
import PageHeader from "@/components/navigation/PageHeader";

interface DepartmentHeaderProps {
  onAddDepartment?: () => void;
  canCreate: boolean;
}

export default function DepartmentHeader({
  onAddDepartment,
  canCreate,
}: DepartmentHeaderProps) {
  return (
    <PageHeader
      breadcrumbs={[{ label: "User Management", href: "/user-management" }]}
      title="Departments"
      subtitle="Manage all departments, their hierarchy and team structure."
      actions={
        canCreate ? (
          <button
            type="button"
            onClick={onAddDepartment}
            className="inline-flex h-[38px] items-center gap-2 rounded-lg bg-[#030526] px-[18px] text-sm font-medium text-white transition-colors hover:bg-[#1a1d30]"
          >
            <Plus className="h-4 w-4" />
            Add New Department
          </button>
        ) : null
      }
    />
  );
}
