"use client";

import { CalendarClock, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import RailCard from "./RailCard";
import { formatDistanceToNow } from "@/lib/date-format";
import type {
  DashboardPendingApprovalItem,
  RecentActivityItem,
  UpcomingDeadlineItem,
} from "@/types/dashboard";
import { describeActivity } from "@/lib/activity-labels";
import { approvalHref, timingWord } from "@/lib/approval-indicators";

/** "Approved a design" as "approved a design", to read after the person's name. */
function activityPhrase(action: string, details: unknown): string {
  const text = describeActivity({
    action,
    details: details && typeof details === "object" ? (details as Record<string, unknown>) : null,
  });
  return text.charAt(0).toLowerCase() + text.slice(1);
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
}

export default function RightSidebar({
  upcomingDeadlines,
  pendingApprovals,
  recentActivity,
}: {
  upcomingDeadlines: UpcomingDeadlineItem[];
  pendingApprovals: DashboardPendingApprovalItem[];
  recentActivity: RecentActivityItem[];
}) {
  const router = useRouter();

  return (
    <aside className="w-full space-y-4">
      <RailCard
        title="Upcoming Deadlines"
        isEmpty={upcomingDeadlines.length === 0}
        emptyText="No deadlines in the next 7 days."
      >
          <div className="space-y-2">
            {upcomingDeadlines.map((item) => (
              <button
                type="button"
                key={item.id}
                onClick={() => router.push(item.href)}
                className="flex w-full items-start gap-2.5 rounded-lg border border-[#D9DBEA] p-2.5 text-left hover:bg-gray-50 transition-colors"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#ADB3DF]/20 shrink-0">
                  <CalendarClock className="h-3.5 w-3.5 text-[#030526]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="truncate text-[11px] font-medium text-[#080D69]">
                    {item.title}
                  </p>
                  <p className="text-[10px] text-[#5F6799]">
                    {item.kind === "PROJECT"
                      ? "Project deadline"
                      : "Task deadline"}
                  </p>
                  <p className="text-[10px] text-[#5F6799]">
                    {formatDate(item.deadline)}
                  </p>
                </div>
                <span className="shrink-0 text-[10px] font-medium text-[#F59E0B]">
                  {item.daysLeft === 0 ? "Due" : `${item.daysLeft}d`}
                </span>
              </button>
            ))}
          </div>
      </RailCard>

      <RailCard
        title="Pending Approvals"
        isEmpty={pendingApprovals.length === 0}
        emptyText="Nothing is waiting for your review."
        footer={
          <button
            type="button"
            onClick={() => router.push("/approvals")}
            className="mt-2.5 flex w-full items-center justify-center gap-1 text-[10px] text-[#5F6799] hover:text-[#080D69] transition-colors"
          >
            View All Approvals <ChevronRight className="h-3 w-3" />
          </button>
        }
      >
          <div className="space-y-2">
            {pendingApprovals.map((approval) => {
              const timing = timingWord(approval.timing);
              const kindLabel =
                approval.kind === "DESIGN"
                  ? `Design approval: ${approval.designName ?? "design"}`
                  : approval.parentTaskId
                    ? "Subtask review"
                    : "Task review";
              return (
                <div
                  key={approval.id}
                  className="flex items-center gap-2.5 rounded-lg border border-[#D9DBEA] p-2.5"
                >
                  <div className="flex-1 min-w-0">
                    <p className="flex items-center gap-1.5 text-[11px] font-medium text-[#080D69]">
                      <span
                        role="img"
                        aria-label="Waiting for your review"
                        title="Waiting for your review"
                        className="inline-block h-2 w-2 shrink-0 rounded-full bg-[#DC2626]"
                      />
                      <span className="truncate">{approval.taskTitle || approval.designName || "Untitled"}</span>
                    </p>
                    <p className="truncate text-[10px] text-[#5F6799]">
                      {approval.projectName || "No project"} · {kindLabel}
                    </p>
                    <p className="text-[10px] text-[#5F6799]">
                      {approval.deadline ? `Deadline ${formatDate(approval.deadline)}` : "No deadline"}
                      {timing && <span className="ml-1.5 font-medium text-[#DC2626]">{timing}</span>}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="shrink-0"
                    onClick={() => router.push(approvalHref(approval))}
                  >
                    Review
                  </Button>
                </div>
              );
            })}
          </div>
      </RailCard>

      <RailCard
        title="Recent Activity"
        isEmpty={recentActivity.length === 0}
        emptyText="No recent activity."
        footer={
          <button
            type="button"
            onClick={() => router.push("/tasks")}
            className="mt-2.5 flex w-full items-center justify-center gap-1 text-[10px] text-[#5F6799] hover:text-[#080D69] transition-colors"
          >
            View All <ChevronRight className="h-3 w-3" />
          </button>
        }
      >
        <div className="space-y-2.5">
          {recentActivity.map((activity) => (
              <div key={activity.id} className="flex items-start gap-2.5">
                <Avatar
                  initials={getInitials(activity.user?.name || "NA")}
                  size="sm"
                  className="shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] text-[#5F6799]">
                    <span className="font-medium text-[#080D69]">
                      {activity.user?.name || "Someone"}
                    </span>{" "}
                    {activityPhrase(activity.action, activity.details)}{" "}
                    <span className="font-medium text-[#080D69]">
                      {activity.taskTitle || activity.projectName || ""}
                    </span>
                  </p>
                  <p className="mt-0.5 text-[10px] text-[#5F6799]/60">
                    {formatDistanceToNow(activity.createdAt)}
                  </p>
                </div>
              </div>
          ))}
        </div>
      </RailCard>
    </aside>
  );
}