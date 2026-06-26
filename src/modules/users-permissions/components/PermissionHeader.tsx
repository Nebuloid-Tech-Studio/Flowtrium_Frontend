import { Check, Loader2, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export default function PermissionHeader({
  roleName,
  roleDescription,
  hasChanges,
  isSaving,
  saveSuccess,
  onSave,
  canAddRole,
  onAddRole,
}: {
  roleName: string;
  roleDescription: string;
  hasChanges: boolean;
  isSaving: boolean;
  saveSuccess: boolean;
  onSave: () => void;
  canAddRole: boolean;
  onAddRole?: () => void;
}) {
  const shouldDisable = (!hasChanges && !saveSuccess) || isSaving;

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
      <div className="flex items-center gap-3">
        {canAddRole && (
          <button
            type="button"
            onClick={onAddRole}
            className="inline-flex h-9 items-center rounded-lg border border-[#D9DBEA] bg-white px-4 text-[13px] font-medium text-[#374151] transition-colors duration-150 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:ring-offset-1"
          >
            <Plus className="mr-1.5 h-4 w-4" strokeWidth={1.8} />
            Add New Role
          </button>
        )}
        <button
          type="button"
          disabled={shouldDisable}
          onClick={onSave}
          className={cn(
            "inline-flex h-9 items-center gap-1.5 rounded-lg border px-4 text-[13px] font-medium transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:ring-offset-1",
            saveSuccess
              ? "border-[#10B981] bg-[#10B981] text-white"
              : "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D] hover:bg-[#DCFCE7]",
            shouldDisable && "cursor-not-allowed opacity-50",
          )}
        >
          {isSaving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Check className="h-4 w-4" strokeWidth={2} />
          )}
          {isSaving ? "Saving..." : saveSuccess ? "Saved" : "Save Changes"}
        </button>
      </div>
    </div>
  );
}
