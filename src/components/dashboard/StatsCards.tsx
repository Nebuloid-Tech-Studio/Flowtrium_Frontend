import {
  AlertTriangle,
  CalendarClock,
  Clock,
  FolderKanban,
} from "lucide-react";
import Card from "@/components/ui/Card";
import Sparkline from "@/components/ui/Sparkline";

const stats = [
  {
    label: "Active Projects",
    value: "24",
    trend: "↑ 8% from last month",
    sparkline: [10, 15, 12, 18, 20, 22, 24],
    color: "#3B82F6",
    icon: FolderKanban,
  },
  {
    label: "Delayed Projects",
    value: "5",
    trend: "↑ 2 from last month",
    sparkline: [2, 3, 1, 4, 2, 5, 5],
    color: "#EF4444",
    icon: AlertTriangle,
  },
  {
    label: "Pending Approvals",
    value: "18",
    trend: "↑ 4 from last month",
    sparkline: [8, 12, 10, 15, 14, 16, 18],
    color: "#8B5CF6",
    icon: Clock,
  },
  {
    label: "Upcoming Deadlines",
    value: "11",
    trend: "↑ 3 from last month",
    sparkline: [5, 7, 6, 9, 8, 10, 11],
    color: "#F59E0B",
    icon: CalendarClock,
  },
];

export default function StatsCards() {
  return (
    <div
      className="mb-4 grid grid-cols-4 gap-4"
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
              <div className="flex items-baseline gap-1.5">
                <span className="text-lg font-bold text-[#080D69]">
                  {stat.value}
                </span>
                <span className="text-[9px] text-[#5F6799]">{stat.trend}</span>
              </div>
            </div>
            <Sparkline data={stat.sparkline} color={stat.color} height={32} />
          </Card>
        );
      })}
    </div>
  );
}
