"use client";

import { UserPlus } from "lucide-react";
import PageHeader from "@/components/navigation/PageHeader";

interface UsersHeaderProps {
  onInvite?: () => void;
}

export default function UsersHeader({ onInvite }: UsersHeaderProps) {
  return (
    <PageHeader
      breadcrumbs={[{ label: "User Management", href: "/user-management" }]}
      title="Users"
      subtitle="Manage all users across the organization. Invite people, and manage their access and roles."
      actions={
        onInvite && (
          <button
            type="button"
            onClick={onInvite}
            className="inline-flex h-[38px] items-center gap-2 rounded-lg bg-[#030526] px-[18px] text-sm font-medium text-white transition-colors hover:bg-[#1a1d30]"
          >
            <UserPlus className="h-4 w-4" />
            Invite Member
          </button>
        )
      }
    />
  );
}
