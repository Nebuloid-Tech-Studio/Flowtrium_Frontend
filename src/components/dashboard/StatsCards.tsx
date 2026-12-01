import {
  AlertTriangle,
  CalendarClock,
  Clock,
  FolderKanban,
} from "lucide-react";
import Card from "@/components/ui/Card";
import type { DashboardSummary } from "@/types/dashboard";

export type StatCardItem = {
  label: string;
  value: string | number;
  /** A second, separate number under the value. */
  detail?: string;
  color: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
};

export function StatCardGrid({ stats }: { stats: StatCardItem[] }) {
  return (
    <div
      className="mb-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      style={{ gridTemplateColumns: "repeat(4,1fr)" }}
    >
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <Card
            key={stat.label}
            className="flex h-[76px] items-center gap-3 px-4"
          >
            <div
              className="flex h-9 w-9 items-center justify-center rounded-lg shrink-0"
              style={{ backgroundColor: `${stat.color}1A` }}
            >
              <Icon className="h-4 w-4" style={{ color: stat.color }} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] text-[#5F6799]">{stat.label}</p>
              <span className="text-lg font-bold text-[#080D69]">
                {String(stat.value)}
              </span>
              {stat.detail && <p className="truncate text-[10px] text-[#5F6799]">{stat.detail}</p>}
            </div>
          </Card>
        );
      })}
    </div>
  );
}

/** The split behind the combined number: task reviews and designs, each counted once. */
function awaitingDetail(summary: DashboardSummary): string {
  const designs = summary.designsAwaitingMyReview ?? 0;
  return `${summary.pendingApprovals} task ${summary.pendingApprovals === 1 ? "review" : "reviews"} · ${designs} ${designs === 1 ? "design" : "designs"}`;
}

export default function StatsCards({
  summary,
}: {
  summary: DashboardSummary;
}) {
  return (
    <StatCardGrid
      stats={[
        { label: "Active Projects", value: summary.activeProjects, color: "#3B82F6", icon: FolderKanban },
        { label: "Delayed Projects", value: summary.delayedProjects, color: "#EF4444", icon: AlertTriangle },
        {
          label: "Awaiting My Review",
          value: summary.awaitingMyReview ?? summary.pendingApprovals,
          detail: awaitingDetail(summary),
          color: "#8B5CF6",
          icon: Clock,
        },
        { label: "Upcoming Deadlines", value: summary.upcomingDeadlines, color: "#F59E0B", icon: CalendarClock },
      ]}
    />
  );
}
