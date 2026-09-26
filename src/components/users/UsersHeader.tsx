"use client";

import { Plus } from "lucide-react";
import PageHeader from "@/components/navigation/PageHeader";

interface UsersHeaderProps {
  onAddUser?: () => void;
}

export default function UsersHeader({ onAddUser }: UsersHeaderProps) {
  return (
    <PageHeader
      breadcrumbs={[{ label: "User Management", href: "/user-management" }]}
      title="Users"
      subtitle="Manage all users across the organization. Add, edit and manage user access and roles."
      actions={
        <button
          type="button"
          onClick={onAddUser}
          className="inline-flex h-[38px] items-center gap-2 rounded-lg bg-[#030526] px-[18px] text-sm font-medium text-white transition-colors hover:bg-[#1a1d30]"
        >
          <Plus className="h-4 w-4" />
          Add New User
        </button>
      }
    />
  );
}
