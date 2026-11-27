"use client";

import { useState } from "react";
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

/** How many entries show before the history is expanded. */
const COLLAPSED_COUNT = 5;

export default function ActivityTimelineCard({
  logs,
}: {
  logs: TaskActivityLog[];
}) {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? logs : logs.slice(0, COLLAPSED_COUNT);

  return (
    <Card className="p-5">
      <h3 className="mb-4 text-sm font-semibold text-[#080D69]">
        Activity Timeline
      </h3>
      <div
        className={`${expanded ? "max-h-[480px]" : "max-h-[280px]"} space-y-3 overflow-y-auto pr-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5665F8]`}
        tabIndex={0}
        role="region"
        aria-label="Task activity"
      >
        {logs.length === 0 && (
          <p className="text-xs text-[#9CA3AF]">No activity yet.</p>
        )}
        {shown.map((log) => (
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
      {logs.length > COLLAPSED_COUNT && (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          className="mt-3 text-xs font-medium text-[#5665F8] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5665F8]"
        >
          {expanded ? "Show less" : `Show all ${logs.length} entries`}
        </button>
      )}
    </Card>
  );
}
