import { ShieldOff } from "lucide-react";

export default function PermissionEmpty() {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-16">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F3F4F6]">
        <ShieldOff className="h-6 w-6 text-[#9CA3AF]" />
      </div>
      <p className="text-sm font-medium text-[#6B7280]">No permissions found</p>
      <p className="text-xs text-[#9CA3AF]">
        This role has no permissions assigned.
      </p>
    </div>
  );
}
