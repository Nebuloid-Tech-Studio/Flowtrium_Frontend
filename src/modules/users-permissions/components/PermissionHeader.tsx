import { Plus } from "lucide-react";

export default function PermissionHeader({
  roleName,
  roleDescription,
  canAddRole,
  onAddRole,
}: {
  roleName: string;
  roleDescription: string;
  canAddRole: boolean;
  onAddRole?: () => void;
}) {
  return (
    <div className="mb-5 flex items-start justify-between">
      <div>
        <h3 className="text-[16px] font-semibold text-[#111827]">
          {roleName}
        </h3>
        <p className="mt-[2px] text-[12px] text-[#6B7280]">
          {roleDescription}
        </p>
      </div>
      {canAddRole && onAddRole && (
        <button
          type="button"
          onClick={onAddRole}
          className="inline-flex h-9 items-center rounded-lg border border-[#D9DBEA] bg-white px-4 text-[13px] font-medium text-[#374151] transition-colors duration-150 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:ring-offset-1"
        >
          <Plus className="mr-1.5 h-4 w-4" strokeWidth={1.8} />
          Add New Role
        </button>
      )}
    </div>
  );
}
