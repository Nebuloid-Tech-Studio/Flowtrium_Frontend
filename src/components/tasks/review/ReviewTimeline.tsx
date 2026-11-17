"use client";

import { Check, Clock, RotateCcw } from "lucide-react";
import type { ReviewTimelineStep } from "@/types/task";

function formatTime(dateStr: string | null): string {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return (
    d.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }) +
    ", " +
    d.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    })
  );
}

const NODE_STYLE: Record<ReviewTimelineStep["state"], string> = {
  done: "border-[#22C55E] bg-[#22C55E] text-white",
  current: "border-[#3B82F6] bg-[#3B82F6] text-white",
  sent_back: "border-[#EF4444] bg-[#EF4444] text-white",
};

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
      <ol className="flex flex-wrap items-start gap-y-4">
        {steps.map((step, i) => {
          const linkToPrevious = i > 0 && steps[i - 1].state === "done" && step.state !== "current";
          return (
            <li
              key={`${step.title}-${i}`}
              className="flex min-w-[88px] flex-1 items-start"
            >
              {i > 0 && (
                <div
                  className={`mt-[14px] h-[2px] flex-1 ${
                    linkToPrevious ? "bg-[#22C55E]" : "bg-[#E5E7EB]"
                  }`}
                />
              )}
              <div className="flex min-w-0 flex-col items-center px-1 text-center">
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs ${NODE_STYLE[step.state]}`}
                >
                  {step.state === "sent_back" ? (
                    <RotateCcw className="h-3.5 w-3.5" />
                  ) : step.state === "current" ? (
                    <Clock className="h-3.5 w-3.5" />
                  ) : (
                    <Check className="h-3.5 w-3.5" />
                  )}
                </div>
                <p className="mt-2 text-[11px] font-medium text-[#080D69]">
                  {step.title}
                </p>
                <p className="mt-0.5 whitespace-nowrap text-[9px] text-[#9CA3AF]">
                  {step.state === "current"
                    ? "In progress"
                    : step.state === "sent_back"
                      ? `Sent back ${formatTime(step.completedAt)}`
                      : formatTime(step.completedAt)}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
