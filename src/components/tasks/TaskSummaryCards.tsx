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
}

const kpiConfig: CardConfig[] = [
  {
    label: "Total Tasks",
    key: "totalTasks",
    color: "#3B82F6",
    icon: ListChecks,
  },
  {
    label: "In Progress",
    key: "inProgressTasks",
    color: "#F59E0B",
    icon: Clock,
  },
  {
    label: "Overdue",
    key: "overdueTasks",
    color: "#EF4444",
    icon: AlertTriangle,
  },
  {
    label: "Completed",
    key: "completedTasks",
    color: "#22C55E",
    icon: CheckCircle2,
  },
];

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
                <span style={{ color: kpi.color }}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-lg font-bold text-[#080D69]">
                  {values[kpi.key]}
                </span>
                <span className="text-[9px] text-[#5F6799]">{kpi.label}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
