"use client";

import { AlertTriangle, Clock, FileCheck } from "lucide-react";

interface ApprovalsSummaryCardsProps {
  pendingReview: number;
  dueToday: number;
  overdue: number;
}

interface CardConfig {
  label: string;
  value: number;
  color: string;
  icon: React.ComponentType<{ className?: string }>;
}

export default function ApprovalsSummaryCards({
  pendingReview,
  dueToday,
  overdue,
}: ApprovalsSummaryCardsProps) {
  const kpiConfig: CardConfig[] = [
    {
      label: "Pending Review",
      value: pendingReview,
      color: "#F59E0B",
      icon: FileCheck,
    },
    {
      label: "Due Today",
      value: dueToday,
      color: "#8B5CF6",
      icon: Clock,
    },
    {
      label: "Overdue",
      value: overdue,
      color: "#F59E0B",
      icon: AlertTriangle,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {kpiConfig.map((kpi) => {
        const Icon = kpi.icon;
        return (
          <div
            key={kpi.label}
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
                  {kpi.value}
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
