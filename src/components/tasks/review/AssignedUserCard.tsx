"use client";

import { MessageSquare } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import Card from "@/components/ui/Card";
import type { TaskUser } from "@/types/task";

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function AssignedUserCard({
  assignee,
}: {
  assignee: TaskUser | null;
}) {
  if (!assignee) return null;

  return (
    <Card className="p-5">
      <h3 className="mb-3 text-sm font-semibold text-[#080D69]">
        Assigned To
      </h3>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar initials={getInitials(assignee.name)} size="md" />
          <div>
            <p className="text-sm font-medium text-[#080D69]">
              {assignee.name}
            </p>
            <p className="text-[11px] text-[#9CA3AF]">{assignee.email}</p>
          </div>
        </div>
        <button
          type="button"
          disabled
          title="Messaging coming soon"
          className="flex h-8 w-8 cursor-not-allowed items-center justify-center rounded-lg border border-[#D9DBEA] text-[#9CA3AF] disabled:opacity-60"
        >
          <MessageSquare className="h-4 w-4" />
        </button>
      </div>
    </Card>
  );
}
