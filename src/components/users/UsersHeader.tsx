"use client";

import { Bell, Moon, Plus } from "lucide-react";

interface UsersHeaderProps {
  onAddUser?: () => void;
}

export default function UsersHeader({ onAddUser }: UsersHeaderProps) {
  return (
    <header className="flex h-[72px] items-center justify-between">
      <div>
        <h1 className="text-2xl font-semibold text-[#111827]">
          User Management / Users
        </h1>
        <p className="mt-[4px] text-[13px] text-[#6B7280]">
          Manage all users across the organization. Add, edit and manage user
          access and roles.
        </p>
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-[#030526] hover:bg-gray-100 transition-colors"
        >
          <Bell className="h-[18px] w-[18px]" />
        </button>
        <button
          type="button"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-[#030526] hover:bg-gray-100 transition-colors"
        >
          <Moon className="h-[18px] w-[18px]" />
        </button>
        <button
          type="button"
          onClick={onAddUser}
          className="ml-3 inline-flex h-[38px] items-center gap-2 rounded-lg bg-[#030526] px-[18px] text-sm font-medium text-white hover:bg-[#1a1d30] transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add New User
        </button>
      </div>
    </header>
  );
}
