"use client";

import {
  AlertTriangle,
  CalendarClock,
  Clock,
  FolderKanban,
} from "lucide-react";

interface ProjectsKPICardsProps {
  activeProjects?: number;
  delayedProjects?: number;
  pendingApprovals?: number;
  designsAwaitingMyReview?: number;
  upcomingDeadlines?: number;
}

const kpiConfig = [
  {
    label: "Active Projects",
    key: "activeProjects" as const,
    color: "#3B82F6",
    icon: FolderKanban,
  },
  {
    label: "Delayed Projects",
    key: "delayedProjects" as const,
    color: "#EF4444",
    icon: AlertTriangle,
  },
  {
    label: "Task Reviews",
    key: "pendingApprovals" as const,
    color: "#8B5CF6",
    icon: Clock,
  },
  {
    label: "Upcoming Deadlines",
    key: "upcomingDeadlines" as const,
    color: "#F59E0B",
    icon: CalendarClock,
  },
];

export default function ProjectsKPICards({
  activeProjects,
  delayedProjects,
  pendingApprovals,
  designsAwaitingMyReview,
  upcomingDeadlines,
}: ProjectsKPICardsProps) {
  const values: Record<string, number | undefined> = {
    activeProjects,
    delayedProjects,
    pendingApprovals,
    upcomingDeadlines,
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {kpiConfig.map((kpi) => {
        const Icon = kpi.icon;
        return (
          <div
            key={kpi.key}
            className="flex h-[100px] flex-col justify-center rounded-xl border border-[#E5E7EB] bg-white p-[18px] shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
          >
            <div className="flex items-center gap-3">
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                style={{ backgroundColor: `${kpi.color}1A` }}
              >
                <Icon className="h-4 w-4" style={{ color: kpi.color }} />
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-lg font-bold text-[#080D69]">
                  {values[kpi.key] ?? "—"}
                </span>
                <span className="text-[9px] text-[#5F6799]">{kpi.label}</span>
              </div>
              {kpi.key === "pendingApprovals" && designsAwaitingMyReview !== undefined && (
                <span className="text-[9px] text-[#5F6799]">Designs awaiting you: {designsAwaitingMyReview}</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
