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
  upcomingDeadlines?: number;
}

const kpiConfig = [
  {
    label: "Active Projects",
    key: "activeProjects" as const,
    color: "#3B82F6",
    icon: FolderKanban,
    trend: [6, 10, 8, 14, 12, 18, 24],
  },
  {
    label: "Delayed Projects",
    key: "delayedProjects" as const,
    color: "#EF4444",
    icon: AlertTriangle,
    trend: [1, 2, 1, 3, 2, 4, 5],
  },
  {
    label: "Pending Approvals",
    key: "pendingApprovals" as const,
    color: "#8B5CF6",
    icon: Clock,
    trend: [5, 8, 7, 11, 10, 14, 18],
  },
  {
    label: "Upcoming Deadlines",
    key: "upcomingDeadlines" as const,
    color: "#F59E0B",
    icon: CalendarClock,
    trend: [3, 5, 4, 7, 6, 9, 11],
  },
];

function MiniSparkline({ data, color }: { data: number[]; color: string }) {
  const width = 72;
  const height = 28;
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((v - min) / range) * height;
    return `${x},${y}`;
  });
  const pathD = `M${points.join(" L")}`;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      className="shrink-0"
    >
      <path
        d={pathD}
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function ProjectsKPICards({
  activeProjects = 0,
  delayedProjects = 0,
  pendingApprovals = 0,
  upcomingDeadlines = 0,
}: ProjectsKPICardsProps) {
  const values: Record<string, number> = {
    activeProjects,
    delayedProjects,
    pendingApprovals,
    upcomingDeadlines,
  };

  return (
    <div className="grid grid-cols-4 gap-4">
      {kpiConfig.map((kpi) => {
        const Icon = kpi.icon;
        return (
          <div
            key={kpi.key}
            className="flex h-[100px] flex-col rounded-xl border border-[#E5E7EB] bg-white p-[18px] shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
          >
            <div className="flex items-start justify-between">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-lg"
                style={{ backgroundColor: `${kpi.color}1A` }}
              >
                <Icon className="h-4 w-4" style={{ color: kpi.color }} />
              </div>
              <MiniSparkline data={kpi.trend} color={kpi.color} />
            </div>
            <div className="mt-auto flex items-baseline gap-1.5">
              <span className="text-lg font-bold text-[#080D69]">
                {values[kpi.key]}
              </span>
              <span className="text-[9px] text-[#5F6799]">{kpi.label}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
