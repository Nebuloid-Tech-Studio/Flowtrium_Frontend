"use client";

import { Plus } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import Card from "@/components/ui/Card";
import type { TaskMemberInfo } from "@/types/task";

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

const AVATAR_COLORS = [
  "bg-[#ADB3DF]",
  "bg-[#F59E0B]",
  "bg-[#22C55E]",
  "bg-[#3B82F6]",
  "bg-[#EF4444]",
  "bg-[#8B5CF6]",
];

export default function TeamMembersCard({
  members,
  permissions,
}: {
  members: TaskMemberInfo[];
  permissions: { canManageMembers: boolean };
}) {
  const visible = members.slice(0, 3);
  const overflow = members.length - 3;

  return (
    <Card className="p-5">
      <h3 className="mb-3 text-sm font-semibold text-[#080D69]">
        Team Members
      </h3>
      <div className="flex items-center">
        <div className="flex -space-x-2">
          {visible.map((m, i) => (
            <div
              key={m.id}
              className={`relative flex h-8 w-8 items-center justify-center rounded-full text-[10px] font-semibold text-[#080D69] ring-2 ring-white ${
                AVATAR_COLORS[i % AVATAR_COLORS.length]
              }`}
            >
              {getInitials(m.user?.name || "?")}
            </div>
          ))}
          {overflow > 0 && (
            <div className="relative flex h-8 w-8 items-center justify-center rounded-full bg-[#E5E7EB] text-[10px] font-semibold text-[#5F6799] ring-2 ring-white">
              +{overflow}
            </div>
          )}
        </div>
        {permissions.canManageMembers && (
          <button
            type="button"
            disabled
            title="Adding team members is coming soon"
            className="ml-2 flex h-8 w-8 cursor-not-allowed items-center justify-center rounded-full border-2 border-dashed border-[#D9DBEA] text-[#9CA3AF] disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
          </button>
        )}
      </div>
    </Card>
  );
}
