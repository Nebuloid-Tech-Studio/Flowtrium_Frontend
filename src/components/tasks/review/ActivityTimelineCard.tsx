"use client";

import Avatar from "@/components/ui/Avatar";
import Card from "@/components/ui/Card";
import { formatDistanceToNow } from "@/lib/date-format";
import type { TaskActivityLog } from "@/types/task";

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function formatAction(log: TaskActivityLog): string {
  const actor = log.actor?.name || "Someone";
  switch (log.action) {
    case "CREATED":
      return `${actor} created this task`;
    case "UPDATED":
      return `${actor} updated this task`;
    case "STATUS_CHANGED":
      if (log.details?.transition === "REJECTED") {
        return log.details?.reopened
          ? `${actor} reopened this task`
          : `${actor} asked for a revision`;
      }
      return `${actor} changed the status`;
    case "ASSIGNED":
      return `${actor} assigned this task`;
    case "COMMENT_ADDED":
      return `${actor} added a comment`;
    case "ATTACHMENT_UPLOADED":
      return `${actor} uploaded an attachment`;
    case "SUBTASK_CREATED":
      return `${actor} created a subtask`;
    case "SUBTASK_COMPLETED":
      return `${actor} completed a subtask`;
    case "OWNER_CHANGED":
      return `${actor} changed the assignee`;
    case "PRIORITY_CHANGED":
      return `${actor} changed the priority`;
    case "COMPLETED":
      return `${actor} completed this task`;
    default:
      return `${actor} performed an action`;
  }
}

function getRejectReason(log: TaskActivityLog): string | null {
  const reason = log.details?.reason;
  return typeof reason === "string" && reason.trim() ? reason : null;
}

export default function ActivityTimelineCard({
  logs,
}: {
  logs: TaskActivityLog[];
}) {
  return (
    <Card className="p-5">
      <h3 className="mb-4 text-sm font-semibold text-[#080D69]">
        Activity Timeline
      </h3>
      <div className="max-h-[300px] space-y-4 overflow-y-auto">
        {logs.length === 0 && (
          <p className="text-xs text-[#9CA3AF]">No activity yet.</p>
        )}
        {logs.map((log) => (
          <div key={log.id} className="flex items-start gap-3">
            <Avatar initials={getInitials(log.actor?.name || "?")} size="sm" />
            <div className="flex-1 min-w-0">
              <p className="text-[12px] text-[#374151]">{formatAction(log)}</p>
              {getRejectReason(log) && (
                <div className="mt-1 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2">
                  <p className="text-[11px] font-medium text-[#B45309]">
                    Reason
                  </p>
                  <p className="mt-0.5 text-[12px] text-[#6B7280]">
                    &ldquo;{getRejectReason(log)}&rdquo;
                  </p>
                </div>
              )}
              <p className="mt-0.5 text-[10px] text-[#9CA3AF]">
                {formatDistanceToNow(log.createdAt)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
