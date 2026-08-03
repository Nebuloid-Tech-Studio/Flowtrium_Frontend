"use client";

import { AlertTriangle, CheckCircle2, ListChecks, Clock } from "lucide-react";

interface TaskSummaryCardsProps {
  totalTasks?: number;
  inProgressTasks?: number;
  overdueTasks?: number;
  completedTasks?: number;
}

interface CardConfig {
  label: string;
  key: keyof TaskSummaryCardsProps;
  color: string;
  icon: React.ComponentType<{ className?: string }>;
  trend: string;
  trendColor: string;
  sparkline: number[];
}

const kpiConfig: CardConfig[] = [
  {
    label: "Total Tasks",
    key: "totalTasks",
    color: "#3B82F6",
    icon: ListChecks,
    trend: "+12% this week",
    trendColor: "#22C55E",
    sparkline: [6, 10, 8, 14, 12, 18, 24],
  },
  {
    label: "In Progress",
    key: "inProgressTasks",
    color: "#F59E0B",
    icon: Clock,
    trend: "Currently Active",
    trendColor: "#6B7280",
    sparkline: [5, 8, 7, 11, 10, 14, 18],
  },
  {
    label: "Overdue",
    key: "overdueTasks",
    color: "#EF4444",
    icon: AlertTriangle,
    trend: "Needs Attention",
    trendColor: "#6B7280",
    sparkline: [1, 2, 1, 3, 2, 4, 5],
  },
  {
    label: "Completed",
    key: "completedTasks",
    color: "#22C55E",
    icon: CheckCircle2,
    trend: "This Month",
    trendColor: "#6B7280",
    sparkline: [3, 5, 4, 7, 6, 9, 11],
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

export default function TaskSummaryCards({
  totalTasks = 0,
  inProgressTasks = 0,
  overdueTasks = 0,
  completedTasks = 0,
}: TaskSummaryCardsProps) {
  const values: Record<string, number> = {
    totalTasks,
    inProgressTasks,
    overdueTasks,
    completedTasks,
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
                <span style={{ color: kpi.color }}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <MiniSparkline data={kpi.sparkline} color={kpi.color} />
            </div>
            <div className="mt-auto">
              <div className="flex items-baseline gap-1.5">
                <span className="text-lg font-bold text-[#080D69]">
                  {values[kpi.key]}
                </span>
                <span className="text-[9px] text-[#5F6799]">{kpi.label}</span>
              </div>
              <p
                className="text-[10px] mt-0.5"
                style={{ color: kpi.trendColor }}
              >
                {kpi.trend}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
