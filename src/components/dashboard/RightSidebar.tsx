"use client";

import { CalendarClock, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { formatDistanceToNow } from "@/lib/date-format";
import type {
  DashboardPendingApprovalItem,
  RecentActivityItem,
  UpcomingDeadlineItem,
} from "@/types/dashboard";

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
      <Card className="p-4">
        <h3 className="mb-3 text-[13px] font-semibold text-[#080D69]">
          Upcoming Deadlines
        </h3>
        {upcomingDeadlines.length === 0 ? (
          <p className="text-[11px] text-[#5F6799]">
            No deadlines in the next 7 days.
          </p>
        ) : (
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
        )}
      </Card>

      <Card className="p-4">
        <h3 className="mb-3 text-[13px] font-semibold text-[#080D69]">
          Pending Approvals
        </h3>
        {pendingApprovals.length === 0 ? (
          <p className="text-[11px] text-[#5F6799]">No pending approvals.</p>
        ) : (
          <div className="space-y-2">
            {pendingApprovals.map((approval) => (
              <div
                key={approval.id}
                className="flex items-center gap-2.5 rounded-lg border border-[#D9DBEA] p-2.5"
              >
                <div className="flex-1 min-w-0">
                  <p className="truncate text-[11px] font-medium text-[#080D69]">
                    {approval.projectName || approval.taskTitle || approval.name}
                  </p>
                  <p className="text-[10px] text-[#5F6799]">{approval.name}</p>
                  <p className="truncate text-[10px] text-[#5F6799]">
                    {approval.requester
                      ? `${approval.requester} \u00b7 ${approval.submittedAt ? formatDistanceToNow(approval.submittedAt) : "submitted"}`
                      : "Awaiting review"}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="shrink-0"
                  onClick={() => router.push(approval.href)}
                >
                  Review
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="p-4">
        <h3 className="mb-3 text-[13px] font-semibold text-[#080D69]">
          Recent Activity
        </h3>
        <div className="space-y-2.5">
          {recentActivity.length === 0 ? (
            <p className="text-[11px] text-[#5F6799]">No recent activity.</p>
          ) : (
            recentActivity.map((activity) => (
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
                    {activity.action}{" "}
                    <span className="font-medium text-[#080D69]">
                      {activity.taskTitle || activity.projectName || ""}
                    </span>
                  </p>
                  <p className="mt-0.5 text-[10px] text-[#5F6799]/60">
                    {formatDistanceToNow(activity.createdAt)}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
        <button
          type="button"
          onClick={() => router.push("/tasks")}
          className="mt-2.5 flex w-full items-center justify-center gap-1 text-[10px] text-[#5F6799] hover:text-[#080D69] transition-colors"
        >
          View All <ChevronRight className="h-3 w-3" />
        </button>
      </Card>
    </aside>
  );
}