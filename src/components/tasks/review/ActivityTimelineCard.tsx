"use client";

import Avatar from "@/components/ui/Avatar";
import Card from "@/components/ui/Card";
import { formatDistanceToNow } from "@/lib/date-format";
import { describeActivity } from "@/lib/activity-labels";
import type { TaskActivityLog } from "@/types/task";

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

/** "Steve Roger submitted for review": the same wording as the Activity Logs page. */
function formatAction(log: TaskActivityLog): string {
  const actor = log.actor?.name || "Someone";
  const text = describeActivity({
    action: log.action,
    details: (log.details ?? null) as Record<string, unknown> | null,
  });
  return `${actor} ${text.charAt(0).toLowerCase()}${text.slice(1)}`;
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
