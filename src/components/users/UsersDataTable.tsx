"use client";

import {
  AlertCircle,
  ChevronDown,
  Download,
  Eye,
  LayoutGrid,
  List,
  MoreHorizontal,
  KeyRound,
  Pencil,
  RefreshCw,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import ProjectsPagination from "@/components/projects/ProjectsPagination";
import type { User } from "@/types/user";

const roleBadgeColors: Record<string, { bg: string; text: string }> = {
  OWNER: { bg: "bg-[#8B5CF61A]", text: "text-[#8B5CF6]" },
  Admin: { bg: "bg-[#8B5CF61A]", text: "text-[#8B5CF6]" },
  Manager: { bg: "bg-[#F59E0B1A]", text: "text-[#F59E0B]" },
  Employee: { bg: "bg-[#22C55E1A]", text: "text-[#22C55E]" },
  Freelancer: { bg: "bg-[#3B82F61A]", text: "text-[#3B82F6]" },
};

const avatarColors = [
  "#3B82F6",
  "#EF4444",
  "#8B5CF6",
  "#F59E0B",
  "#22C55E",
  "#EC4899",
  "#14B8A6",
  "#6366F1",
];

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

interface UsersDataTableProps {
  users: User[];
  loading: boolean;
  error: string | null;
  page: number;
  totalPages: number;
  search: string;
  roleFilter: string;
  departmentFilter: string;
  statusFilter: string;
  onSearchChange: (search: string) => void;
  onRoleChange: (role: string) => void;
  /** Roles to filter by; the value sent back is the role's id. */
  roleOptions?: { id: number; name: string }[];
  onDepartmentChange: (department: string) => void;
  onStatusChange: (status: string) => void;
  onPageChange: (page: number) => void;
  onRetry: () => void;
  onEdit?: (user: User) => void;
  onPermissions?: (user: User) => void;
  onDelete?: (user: User) => void;
  onResetPassword?: (user: User) => void;
  /** Whether the signed-in person may reset the password of, or delete, this user. */
  canManage?: (user: User) => boolean;
  total: number;
  /** Hidden for Managers, who only ever see Employees. */
  showRoleFilter?: boolean;
}

export default function UsersDataTable({
  users,
  loading,
  error,
  page,
  totalPages,
  search,
  roleFilter,
  departmentFilter,
  statusFilter,
  onSearchChange,
  onRoleChange,
  roleOptions = [],
  onDepartmentChange,
  onStatusChange,
  onPageChange,
  onRetry,
  onEdit,
  onPermissions,
  onDelete,
  onResetPassword,
  canManage,
  total,
  showRoleFilter = true,
}: UsersDataTableProps) {
  const departmentOptions = [
    ...new Map(
      users
        .map((u) => u.department)
        .filter((d): d is { id: string; name: string } => d != null && d.id != null)
        .map((d) => [d.id, d.name])
    ).entries(),
  ];

  function renderBody() {
    if (loading) {
      return (
        <tr>
          <td colSpan={8} className="px-3 py-8">
            <div className="flex flex-col gap-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton items
                  key={i}
                  className="flex h-14 items-center gap-3 animate-pulse"
                >
                  <div className="h-[14px] w-[14px] rounded bg-gray-200" />
                  <div className="flex items-center gap-3 flex-1">
                    <div className="h-8 w-8 rounded-full bg-gray-200" />
                    <div className="space-y-1.5">
                      <div className="h-3 w-28 rounded bg-gray-200" />
                      <div className="h-2.5 w-36 rounded bg-gray-200" />
                    </div>
                  </div>
                  <div className="h-5 w-14 rounded bg-gray-200" />
                  <div className="h-3 w-20 rounded bg-gray-200" />
                  <div className="h-3 w-28 rounded bg-gray-200" />
                  <div className="h-3 w-24 rounded bg-gray-200" />
                  <div className="flex gap-1">
                    <div className="h-5 w-5 rounded bg-gray-200" />
                    <div className="h-5 w-5 rounded bg-gray-200" />
                    <div className="h-5 w-5 rounded bg-gray-200" />
                  </div>
                  <div className="h-5 w-14 rounded bg-gray-200" />
                  <div className="flex gap-1">
                    <div className="h-8 w-8 rounded-md bg-gray-200" />
                    <div className="h-8 w-8 rounded-md bg-gray-200" />
                    <div className="h-8 w-8 rounded-md bg-gray-200" />
                    <div className="h-8 w-8 rounded-md bg-gray-200" />
                  </div>
                </div>
              ))}
            </div>
          </td>
        </tr>
      );
    }

    if (error && error !== "ACCESS_DENIED") {
      return (
        <tr>
          <td colSpan={8} className="h-32 text-center text-sm text-[#6B7280]">
            <div className="flex flex-col items-center justify-center gap-2">
              <AlertCircle className="h-8 w-8 text-[#EF4444]" />
              <p className="text-sm font-medium text-[#EF4444]">{error}</p>
              <p className="text-xs text-[#9CA3AF]">Please try again.</p>
              <button
                type="button"
                onClick={onRetry}
                className="mt-1 inline-flex items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#374151] hover:bg-gray-50 transition-colors"
              >
                <RefreshCw className="h-3 w-3" />
                Retry
              </button>
            </div>
          </td>
        </tr>
      );
    }

    if (users.length === 0) {
      return (
        <tr>
          <td colSpan={8} className="h-32 text-center text-sm text-[#6B7280]">
            <div className="flex flex-col items-center justify-center gap-2">
              <Users className="h-8 w-8 text-[#D9DBEA]" />
              <p className="text-sm font-medium text-[#6B7280]">
                No users found.
              </p>
              <p className="text-xs text-[#9CA3AF]">
                {search
                  ? "Try adjusting your search or filter criteria."
                  : "No users in this organization yet."}
              </p>
            </div>
          </td>
        </tr>
      );
    }

    return users.map((user) => {
      const initials = getInitials(user.name);
      const colorIdx =
        user.name.length > 0
          ? user.name.charCodeAt(0) % avatarColors.length
          : 0;
      const roleColor = roleBadgeColors[user.role?.name || ""] || {
        bg: "bg-[#6B72801A]",
        text: "text-[#6B7280]",
      };

      return (
        <tr
          key={user.id}
          className="border-b border-[#F3F4F6] last:border-b-0 h-16 hover:bg-[#FAFBFC] transition-colors"
        >
          <td className="px-3 py-0">
            <div className="flex items-center gap-3">
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white"
                style={{ backgroundColor: avatarColors[colorIdx] }}
              >
                {initials}
              </div>
              <div className="min-w-0">
                <p className="text-[13px] font-medium text-[#111827] truncate">
                  {user.name}
                </p>
                <p className="text-[11px] text-[#6B7280] truncate">
                  {user.email}
                </p>
              </div>
            </div>
          </td>
          <td className="px-3 py-0">
            <span className="text-[13px] text-[#374151]">
              {user.employeeCode}
            </span>
          </td>
          <td className="px-3 py-0">
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-medium ${roleColor.bg} ${roleColor.text}`}
            >
              {user.role?.name || "—"}
            </span>
          </td>
          <td className="px-3 py-0">
            <span className="text-[13px] text-[#374151]">
              {user.designation}
            </span>
          </td>
          <td className="px-3 py-0">
            <span className="text-[13px] text-[#374151]">
              {user.department?.name || "—"}
            </span>
          </td>
          <td className="px-3 py-0">
            <div className="flex max-w-[220px] flex-wrap items-center gap-1">
              {user.skills?.length ? user.skills.map((skill) => <span key={skill} className="rounded-full bg-[#EEF2FF] px-2 py-1 text-[10px] text-[#4338CA]">{skill}</span>) : <span className="text-[11px] text-[#9CA3AF]">?</span>}
            </div>
          </td>
          <td className="px-3 py-0">
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-medium ${user.status === "ACTIVE"
                ? "bg-[#22C55E1A] text-[#22C55E]"
                : "bg-[#6B72801A] text-[#6B7280]"
                }`}
            >
              {user.status === "ACTIVE" ? "Active" : "Inactive"}
            </span>
          </td>
          <td className="px-3 py-0">
            <div className="flex items-center gap-1">
              <button
                type="button"
                className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-[#F9FAFB] transition-colors"
                title="View"
              >
                <Eye className="h-3.5 w-3.5" />
              </button>
              {onEdit && (
                <button
                  type="button"
                  onClick={() => onEdit(user)}
                  className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-[#F9FAFB] transition-colors"
                  title="Edit"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              )}
              {onResetPassword && (!canManage || canManage(user)) && (
                <button
                  type="button"
                  onClick={() => onResetPassword(user)}
                  className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-[#F9FAFB] transition-colors"
                  title="Send password reset link"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                </button>
              )}
              {onDelete && (!canManage || canManage(user)) && (
                <button
                  type="button"
                  onClick={() => onDelete(user)}
                  className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-[#F9FAFB] transition-colors"
                  title="Delete"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
              {onPermissions && <button
                type="button"
                onClick={() => onPermissions(user)}
                className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-[#F9FAFB] transition-colors"
                title="User permissions"
                aria-label={`Edit permissions for ${user.name}`}
              >
                <MoreHorizontal className="h-3.5 w-3.5" />
              </button>}
            </div>
          </td>
        </tr>
      );
    });
  }

  const from = total === 0 ? 0 : (page - 1) * 10 + 1;
  const to = Math.min(page * 10, total);

  return (
    <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.05)]">
      {/* Toolbar */}
      <div className="flex h-[52px] items-center justify-between border-b border-[#E5E7EB] px-5">
        <div className="flex items-center gap-3" />
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
            <input
              type="text"
              placeholder="Search users..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              className="h-8 w-60 rounded-md border border-[#E5E7EB] pl-9 pr-3 text-xs text-[#374151] outline-none placeholder:text-[#6B7280] focus:border-[#080D69]"
            />
          </div>
          {showRoleFilter && (
            <div className="relative">
              <select
                value={roleFilter}
                onChange={(e) => onRoleChange(e.target.value)}
                className="h-8 appearance-none rounded-md border border-[#E5E7EB] bg-white pl-3 pr-8 text-xs font-medium text-[#374151] outline-none hover:bg-gray-50 transition-colors"
              >
                <option value="">All Roles</option>
                {roleOptions.map((role) => (
                  <option key={role.id} value={String(role.id)}>
                    {role.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]" />
            </div>
          )}
          <div className="relative">
            <select
              value={departmentFilter}
              onChange={(e) => onDepartmentChange(e.target.value)}
              className="h-8 appearance-none rounded-md border border-[#E5E7EB] bg-white pl-3 pr-8 text-xs font-medium text-[#374151] outline-none hover:bg-gray-50 transition-colors"
            >
              <option value="">All Departments</option>
              {departmentOptions.map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]" />
          </div>
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => onStatusChange(e.target.value)}
              className="h-8 appearance-none rounded-md border border-[#E5E7EB] bg-white pl-3 pr-8 text-xs font-medium text-[#374151] outline-none hover:bg-gray-50 transition-colors"
            >
              <option value="">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]" />
          </div>
          <div className="flex items-center gap-1">

          </div>

        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-[#F9FAFB]">
              <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                User
              </th>
              <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                Employee ID
              </th>
              <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                User Type
              </th>
              <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                Designation
              </th>
              <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                Department
              </th>
              <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                Skills
              </th>
              <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                Status
              </th>
              <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                Action
              </th>
            </tr>
          </thead>
          <tbody>{renderBody()}</tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-[#E5E7EB] px-5 py-3">
        <p className="text-[12px] text-[#6B7280]">
          Showing {from} to {to} of {total} users
        </p>
        {!loading && !error && (
          <ProjectsPagination
            page={page}
            totalPages={totalPages}
            onPageChange={onPageChange}
          />
        )}
      </div>
    </div>
  );
}
