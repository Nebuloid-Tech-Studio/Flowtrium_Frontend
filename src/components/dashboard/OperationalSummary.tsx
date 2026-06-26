import { TrendingUp } from "lucide-react";
import Card from "@/components/ui/Card";

export default function OperationalSummary() {
  return (
    <Card className="mb-4 flex h-[92px] items-center justify-between px-5">
      <div>
        <h3 className="text-[13px] font-semibold text-[#080D69]">
          Today&apos;s Operational Summary
        </h3>
        <ul className="mt-2 space-y-1">
          {[
            "4 active milestones due today",
            "2 project deliveries scheduled",
            "3 pending code reviews",
            "1 stakeholder meeting at 3 PM",
          ].map((item) => (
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

      <div className="flex gap-3">
        <MetricBox label="Productivity" value="↑12%" color="#22C55E" />
        <MetricBox label="Project Health" value="85%" color="#3B82F6" />
        <MetricBox label="On Time Delivery" value="92%" color="#8B5CF6" />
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
        <div className="mt-0.5 flex items-center justify-center gap-0.5">
          <span className="text-[15px] font-bold" style={{ color }}>
            {value}
          </span>
          <TrendingUp className="h-3 w-3" style={{ color }} />
        </div>
      </div>
    </div>
  );
}
