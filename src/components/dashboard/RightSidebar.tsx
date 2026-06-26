"use client";

import { ChevronRight, Clock } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import {
  operationalItems,
  pendingApprovals,
  recentActivities,
} from "@/data/dashboard";

export default function RightSidebar() {
  return (
    <aside className="w-full space-y-4">
      <Card className="p-4">
        <h3 className="mb-3 text-[13px] font-semibold text-[#080D69]">
          Today&apos;s Operational Summary
        </h3>
        <div className="space-y-2">
          {operationalItems.map((item) => (
            <div
              key={item.id}
              className="flex items-start gap-2.5 rounded-lg border border-[#D9DBEA] p-2.5"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#ADB3DF]/20 shrink-0">
                <Clock className="h-3.5 w-3.5 text-[#030526]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-medium text-[#080D69] truncate">
                  {item.projectName}
                </p>
                <p className="text-[10px] text-[#5F6799]">{item.category}</p>
                <p className="text-[10px] text-[#5F6799]">{item.date}</p>
              </div>
              <span className="shrink-0 text-[10px] font-medium text-[#F59E0B]">
                {item.daysLeft === 0 ? "Due" : `${item.daysLeft}d`}
              </span>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-4">
        <h3 className="mb-3 text-[13px] font-semibold text-[#080D69]">
          Pending Approvals
        </h3>
        <div className="space-y-2">
          {pendingApprovals.map((approval) => (
            <div
              key={approval.id}
              className="flex items-center gap-2.5 rounded-lg border border-[#D9DBEA] p-2.5"
            >
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-medium text-[#080D69] truncate">
                  {approval.project}
                </p>
                <p className="text-[10px] text-[#5F6799]">{approval.type}</p>
                <p className="text-[10px] text-[#5F6799]">
                  {approval.requester} &middot; {approval.date}
                </p>
              </div>
              <Button size="sm" variant="outline" className="shrink-0">
                Review
              </Button>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-4">
        <h3 className="mb-3 text-[13px] font-semibold text-[#080D69]">
          Recent Activity
        </h3>
        <div className="space-y-2.5">
          {recentActivities.map((activity) => (
            <div key={activity.id} className="flex items-start gap-2.5">
              <Avatar
                initials={activity.initials}
                size="sm"
                className="shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="text-[11px] text-[#5F6799]">
                  <span className="font-medium text-[#080D69]">
                    {activity.user}
                  </span>{" "}
                  {activity.action}{" "}
                  <span className="font-medium text-[#080D69]">
                    {activity.target}
                  </span>
                </p>
                <p className="mt-0.5 text-[10px] text-[#5F6799]/60">
                  {activity.time}
                </p>
              </div>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="mt-2.5 flex w-full items-center justify-center gap-1 text-[10px] text-[#5F6799] hover:text-[#080D69] transition-colors"
        >
          View All <ChevronRight className="h-3 w-3" />
        </button>
      </Card>
    </aside>
  );
}
