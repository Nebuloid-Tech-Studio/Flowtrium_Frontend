"use client";

import { Check, Clock, Circle } from "lucide-react";
import type { ReviewTimelineStep } from "@/types/task";

function formatTime(dateStr: string | null): string {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }) + ", " + d.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export default function ReviewTimeline({
  steps,
}: {
  steps: ReviewTimelineStep[];
}) {
  return (
    <div className="rounded-xl border border-[#D9DBEA] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.05)]">
      <h3 className="mb-4 text-sm font-semibold text-[#080D69]">
        Review Timeline
      </h3>
      <div className="relative flex items-start justify-between">
        {/* Progress line */}
        <div className="absolute top-[14px] left-[14px] right-[14px] h-[2px] bg-[#E5E7EB]" />
        <div
          className="absolute top-[14px] left-[14px] h-[2px] bg-[#22C55E] transition-all duration-500"
          style={{
            width: steps.length > 1
              ? `calc(${((steps.filter((s) => s.completed).length - 1) / (steps.length - 1)) * 100}% - 0px)`
              : "0%",
          }}
        />

        {steps.map((step, i) => {
          const isCompleted = step.completed;
          const isLast = i === steps.length - 1;
          const isCurrent = isCompleted && !isLast && !steps[i + 1]?.completed;

          return (
            <div
              key={step.title}
              className="relative z-10 flex flex-1 flex-col items-center text-center"
            >
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-medium ${
                  isCompleted
                    ? "border-[#22C55E] bg-[#22C55E] text-white"
                    : isCurrent
                      ? "border-[#3B82F6] bg-[#3B82F6] text-white"
                      : "border-[#D9DBEA] bg-white text-[#9CA3AF]"
                }`}
              >
                {isCompleted ? (
                  <Check className="h-3.5 w-3.5" />
                ) : isCurrent ? (
                  <Clock className="h-3.5 w-3.5" />
                ) : (
                  <Circle className="h-3.5 w-3.5" />
                )}
              </div>
              <p
                className={`mt-2 text-[11px] font-medium ${
                  isCompleted ? "text-[#080D69]" : "text-[#9CA3AF]"
                }`}
              >
                {step.title}
              </p>
              <p className="mt-0.5 text-[9px] text-[#9CA3AF]">
                {isCompleted
                  ? formatTime(step.completedAt)
                  : "Pending"}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
