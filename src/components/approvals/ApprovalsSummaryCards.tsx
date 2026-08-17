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
  trend: string;
  trendColor: string;
  sparkline: number[];
}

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
      trend: "Awaiting Review",
      trendColor: "#5F6799",
      sparkline: [3, 5, 4, 7, 6, 9, pendingReview || 11],
    },
    {
      label: "Due Today",
      value: dueToday,
      color: "#8B5CF6",
      icon: Clock,
      trend: "View Tasks →",
      trendColor: "#5665F8",
      sparkline: [8, 12, 10, 15, 14, 18, dueToday || 18],
    },
    {
      label: "Overdue",
      value: overdue,
      color: "#F59E0B",
      icon: AlertTriangle,
      trend: "View Tasks →",
      trendColor: "#5665F8",
      sparkline: [2, 4, 3, 6, 5, 8, overdue || 18],
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {kpiConfig.map((kpi) => {
        const Icon = kpi.icon;
        return (
          <div
            key={kpi.label}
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
                  {kpi.value}
                </span>
                <span className="text-[9px] text-[#5F6799]">{kpi.label}</span>
              </div>
              <p
                className="mt-0.5 text-[10px]"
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
