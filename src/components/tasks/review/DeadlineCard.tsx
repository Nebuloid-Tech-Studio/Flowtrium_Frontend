"use client";

import { Calendar } from "lucide-react";
import Card from "@/components/ui/Card";

function getRemainingDays(deadline: string | null): {
  days: number;
  label: string;
  color: string;
} {
  if (!deadline) return { days: 0, label: "No deadline", color: "text-[#9CA3AF]" };
  const now = new Date();
  const dl = new Date(deadline);
  const diff = Math.ceil((dl.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (diff < 0) {
    const late = Math.abs(diff);
    return { days: diff, label: `${late} ${late === 1 ? "day" : "days"} overdue`, color: "text-[#EF4444]" };
  }
  if (diff === 0) return { days: 0, label: "Due today", color: "text-[#EF4444]" };
  if (diff === 1) return { days: 1, label: "1 day remaining", color: "text-[#EF4444]" };
  if (diff <= 3) return { days: diff, label: `${diff} days remaining`, color: "text-[#EF4444]" };
  if (diff <= 7) return { days: diff, label: `${diff} days remaining`, color: "text-[#F59E0B]" };
  return { days: diff, label: `${diff} days remaining`, color: "text-[#22C55E]" };
}

function formatDate(d: string): string {
  return new Date(d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function DeadlineCard({
  deadline,
  isCompleted = false,
}: {
  deadline: string | null;
  isCompleted?: boolean;
}) {
  // A finished task has nothing left to count down to.
  const { label, color } = isCompleted
    ? { label: "Completed", color: "text-[#22C55E]" }
    : getRemainingDays(deadline);

  return (
    <Card className="p-5">
      <h3 className="mb-3 text-sm font-semibold text-[#080D69]">Deadline</h3>
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#3B82F61A]">
          <Calendar className="h-5 w-5 text-[#3B82F6]" />
        </div>
        <div>
          <p className="text-sm font-medium text-[#080D69]">
            {deadline ? formatDate(deadline) : "No deadline set"}
          </p>
          <p className={`text-[11px] font-medium ${color}`}>{label}</p>
        </div>
      </div>
    </Card>
  );
}
