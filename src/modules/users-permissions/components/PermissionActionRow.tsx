import { CheckCircle, Eye, Pencil, XCircle } from "lucide-react";
import type { AccessLevel, Permission } from "../types/permission";

const LEVELS: { key: AccessLevel; color: string }[] = [
  { key: "FULL", color: "text-[#22C55E]" },
  { key: "VIEW", color: "text-[#6366F1]" },
  { key: "CREATE_UPDATE", color: "text-[#F97316]" },
  { key: "NONE", color: "text-[#EF4444]" },
];

const ACCESS_ICONS: Record<AccessLevel, typeof CheckCircle> = {
  FULL: CheckCircle,
  VIEW: Eye,
  CREATE_UPDATE: Pencil,
  NONE: XCircle,
};

export default function PermissionActionRow({
  permission,
  value,
}: {
  permission: Permission;
  value: AccessLevel;
}) {
  return (
    <div className="grid grid-cols-[minmax(280px,1fr)_110px_110px_140px_110px] items-center h-[34px] hover:bg-[#F8FAFC] transition-all duration-150">
      <span className="text-[13px] font-medium text-[#374151] pl-4">
        {permission.displayName}
      </span>
      {LEVELS.map((level) => {
        const Icon = ACCESS_ICONS[level.key];
        return (
          <div key={level.key} className="flex items-center justify-center">
            {value === level.key && (
              <Icon
                className={`w-4 h-4 ${level.color} transition-transform duration-150 hover:scale-105`}
                strokeWidth={1.8}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
