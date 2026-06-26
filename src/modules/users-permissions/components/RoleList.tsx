import { cn } from "@/lib/utils";
import type { Role } from "../types/role";
import { RoleListSkeleton } from "./PermissionSkeleton";

export default function RoleList({
  roles,
  selectedRoleId,
  onSelect,
  loading,
}: {
  roles: Role[];
  selectedRoleId: string | null;
  onSelect: (role: Role) => void;
  loading: boolean;
}) {
  if (loading) {
    return <RoleListSkeleton />;
  }

  return (
    <div className="space-y-[6px]">
      {roles.map((role) => {
        const isSelected = role.id === selectedRoleId;
        return (
          <button
            key={role.id}
            type="button"
            onClick={() => onSelect(role)}
            className={cn(
              "flex h-9 w-full items-center rounded-lg px-3 text-left text-[13px] transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:ring-offset-1",
              isSelected
                ? "border border-[#C7D2FE] bg-[#E8EEFF] font-semibold text-[#1E3A8A]"
                : "font-medium text-[#6B7280] hover:bg-gray-50",
            )}
          >
            {role.name}
          </button>
        );
      })}
    </div>
  );
}
