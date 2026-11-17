import Card from "@/components/ui/Card";
import type {
  DashboardHealth,
  DashboardOperationalSummary,
} from "@/types/dashboard";

function pluralize(count: number, word: string): string {
  return count === 1 ? word : `${word}s`;
}

export default function OperationalSummary({
  operational,
  health,
}: {
  operational: DashboardOperationalSummary;
  health: DashboardHealth;
}) {
  const items: string[] = [];
  if (operational.tasksDueToday > 0)
    items.push(
      `${operational.tasksDueToday} ${pluralize(operational.tasksDueToday, "task")} due today`,
    );
  if (operational.tasksOverdue > 0)
    items.push(
      `${operational.tasksOverdue} ${pluralize(operational.tasksOverdue, "task")} overdue`,
    );
  if (operational.projectsDueToday > 0)
    items.push(
      `${operational.projectsDueToday} ${pluralize(operational.projectsDueToday, "project delivery")} scheduled today`,
    );
  if (operational.tasksInReview > 0)
    items.push(
      `${operational.tasksInReview} ${pluralize(operational.tasksInReview, "task")} under review`,
    );
  if (operational.deliverablesAwaitingApproval > 0)
    items.push(
      `${operational.deliverablesAwaitingApproval} ${pluralize(operational.deliverablesAwaitingApproval, "deliverable")} awaiting approval`,
    );
  if (items.length === 0) items.push("No pending deliverables today");

  const metrics = [
    {
      label: "Productivity",
      value:
        health.productivity && health.productivity.total > 0
          ? `${health.productivity.percentage}%`
          : "—",
      color: "#22C55E",
    },
    {
      label: "Project Health",
      value: health.projectHealth !== null ? `${health.projectHealth}%` : "—",
      color: "#3B82F6",
    },
    {
      label: "On Time Delivery",
      value:
        health.onTimeDelivery !== null ? `${health.onTimeDelivery}%` : "—",
      color: "#8B5CF6",
    },
  ];

  return (
    <Card className="mb-4 flex flex-col gap-3 px-5 py-4 lg:h-[92px] lg:flex-row lg:items-center lg:justify-between lg:gap-0 lg:py-0">
      <div>
        <h3 className="text-[13px] font-semibold text-[#080D69]">
          Today&apos;s Operational Summary
        </h3>
        <ul className="mt-2 space-y-1">
          {items.map((item) => (
            <li
              key={item}
              className="flex items-center gap-2 text-[11px] text-[#5F6799]"
            >
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B82F6]" />
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap gap-3">
        {metrics.map((metric) => (
          <MetricBox
            key={metric.label}
            label={metric.label}
            value={metric.value}
            color={metric.color}
          />
        ))}
      </div>
    </Card>
  );
}

function MetricBox({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div
      className="flex w-[90px] items-center justify-center rounded-lg border border-[#D9DBEA] bg-white px-3"
      style={{ height: "64px" }}
    >
      <div className="text-center">
        <p className="text-[10px] text-[#5F6799]">{label}</p>
        <span className="mt-0.5 block text-[15px] font-bold" style={{ color }}>
          {value}
        </span>
      </div>
    </div>
  );
}