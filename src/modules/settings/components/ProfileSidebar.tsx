import { Settings, User } from "lucide-react";

export default function ProfileSidebar() {
  return (
    <div className="w-[240px] shrink-0 rounded-xl border border-[#E5E7EB] bg-white p-3">
      <div className="mb-3 flex h-10 items-center gap-2">
        <Settings className="h-4 w-4 text-[#6B7280]" />
        <span className="text-[13px] font-semibold text-[#111827]">
          General Settings
        </span>
      </div>
      <div className="space-y-1">
        <div className="flex h-9 items-center gap-2 rounded-lg border border-[#C7D2FE] bg-[#E8EEFF] px-3">
          <User className="h-4 w-4 text-[#1E3A8A]" />
          <span className="text-[13px] font-semibold text-[#1E3A8A]">
            Personal Profile
          </span>
        </div>
        <div className="flex h-9 items-center gap-2 rounded-lg px-3 text-[#6B7280] hover:bg-gray-50 transition-colors">
          <Settings className="h-4 w-4" />
          <span className="text-[13px] font-medium">Preferences</span>
        </div>
      </div>
    </div>
  );
}
