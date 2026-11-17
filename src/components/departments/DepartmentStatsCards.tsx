"use client";

import { Building2, Users, UserCheck, FolderKanban, TrendingUp } from "lucide-react";

interface DepartmentStatsCardsProps {
  totalDepartments: number;
  totalEmployees: number;
  totalHeads: number;
  totalActiveProjects: number;
  avgPerformance: number;
  loading: boolean;
}

const statCards = [
  {
    key: "total",
    label: "Total Departments",
    icon: Building2,
    color: "#4F46E5",
    bgColor: "#EEF2FF",
    getValue: (props: DepartmentStatsCardsProps) => props.totalDepartments,
  },
  {
    key: "employees",
    label: "Total Employees",
    icon: Users,
    color: "#22C55E",
    bgColor: "#DCFCE7",
    getValue: (props: DepartmentStatsCardsProps) => props.totalEmployees,
  },
  {
    key: "heads",
    label: "Department Heads",
    icon: UserCheck,
    color: "#F59E0B",
    bgColor: "#FEF3C7",
    getValue: (props: DepartmentStatsCardsProps) => props.totalHeads,
  },
  {
    key: "projects",
    label: "Active Projects",
    icon: FolderKanban,
    color: "#3B82F6",
    bgColor: "#DBEAFE",
    getValue: (props: DepartmentStatsCardsProps) => props.totalActiveProjects,
  },
  {
    key: "performance",
    label: "Avg. Performance",
    icon: TrendingUp,
    color: "#8B5CF6",
    bgColor: "#F3E8FF",
    getValue: (props: DepartmentStatsCardsProps) => `${props.avgPerformance}%`,
  },
];

export default function DepartmentStatsCards(
  props: DepartmentStatsCardsProps,
) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {statCards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.key}
            className="flex h-[110px] items-center gap-4 rounded-xl border border-[#E5E7EB] bg-white px-5 shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
          >
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
              style={{ backgroundColor: card.bgColor }}
            >
              <Icon className="h-5 w-5" style={{ color: card.color }} />
            </div>
            <div>
              <p className="text-[12px] font-medium text-[#6B7280]">
                {card.label}
              </p>
              {props.loading ? (
                <div className="mt-1 h-7 w-10 animate-pulse rounded bg-gray-200" />
              ) : (
                <p className="text-[28px] font-bold leading-tight text-[#111827]">
                  {card.getValue(props)}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
