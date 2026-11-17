"use client";

import { Check, Circle, Clock, RotateCcw } from "lucide-react";
import type { ReviewTimelineStep } from "@/types/task";

const LIFECYCLE_STAGES = [
  "Task Created",
  "Assigned",
  "Task Started",
  "Work Submitted",
  "Review",
  "Completed",
] as const;

/**
 * Normalizes backend timeline step titles onto the canonical lifecycle labels.
 * The backend emits "Submitted For Review" for the work-submission milestone.
 */
function normalizeStepTitle(title: string): string {
  const trimmed = title.trim();
  if (trimmed.toLowerCase() === "submitted for review") {
    return "Work Submitted";
  }
  return trimmed;
}

interface MergedStep {
  title: string;
  completed: boolean;
  completedAt: string | null;
  user: ReviewTimelineStep["user"];
}

function buildLifecycleSteps(
  backend: ReviewTimelineStep[],
): MergedStep[] {
  const byTitle = new Map<string, ReviewTimelineStep>();

  for (const step of backend) {
    byTitle.set(normalizeStepTitle(step.title), step);
  }

  return LIFECYCLE_STAGES.map((title): MergedStep => {
    const match = byTitle.get(title);
    if (match) {
      return {
        title,
        completed: match.completed,
        completedAt: match.completedAt,
        user: match.user,
      };
    }
    return { title, completed: false, completedAt: null, user: null };
  });
}

/**
 * Resolves which lifecycle stage the task is currently AT from the steps the
 * backend actually returned (the backend only includes a step once its
 * milestone is reached):
 * - "Completed" present        -> task finished, no active stage
 * - "Work Submitted" present   -> review underway -> current = "Review"
 * - "Task Started" present     -> work underway -> current = "Task Started"
 * - otherwise pending          -> current = "Assigned" if unassigned,
 *                                 otherwise "Task Started"
 */
function resolveCurrentIndex(steps: MergedStep[]): number | null {
  const titles = new Set(steps.map((s) => s.title));

  if (titles.has("Completed")) return null;
  if (titles.has("Work Submitted")) return 4;
  if (titles.has("Task Started")) return 2;

  return steps[1]?.completed ? 2 : 1;
}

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

export default function ReviewTimeline({
  steps,
}: {
  steps: ReviewTimelineStep[];
}) {
  const merged = buildLifecycleSteps(steps);
  const lastIdx = merged.length - 1;
  const currentIndex = resolveCurrentIndex(merged);

  // The current stage renders as active (blue) even when its underlying data
  // flag is completed, so it must be excluded from the green section.
  const lastGreenIdx = currentIndex === null ? lastIdx : currentIndex - 1;

  return (
    <div className="rounded-xl border border-[#D9DBEA] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.05)]">
      <h3 className="mb-4 text-sm font-semibold text-[#080D69]">
        Review Timeline
      </h3>
      <div className="relative flex items-start justify-between">
        {/* Background connector line spanning all stages */}
        <div className="absolute top-[14px] left-[14px] right-[14px] h-[2px] bg-[#E5E7EB]" />
        {/* Green connector extending only through completed stages */}
        <div
          className="absolute top-[14px] left-[14px] h-[2px] bg-[#22C55E] transition-all duration-500"
          style={{
            width:
              lastIdx > 0 && lastGreenIdx > 0
                ? `calc(${(lastGreenIdx / lastIdx) * 100}% - 0px)`
                : "0%",
          }}
        />

        {merged.map((step, i) => {
          const isCompleted = step.completed && i !== currentIndex;
          const isCurrent = i === currentIndex;
          // Being sent back is not a finished step to celebrate: it is shown in red.
          const isSentBack = isCompleted && step.title === "Revision Required";

          return (
            <div
              key={step.title}
              className="relative z-10 flex min-w-0 flex-1 flex-col items-center px-0.5 text-center"
            >
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-medium ${
                  isSentBack
                    ? "border-[#EF4444] bg-[#EF4444] text-white"
                    : isCompleted
                    ? "border-[#22C55E] bg-[#22C55E] text-white"
                    : isCurrent
                      ? "border-[#3B82F6] bg-[#3B82F6] text-white"
                      : "border-[#D9DBEA] bg-white text-[#9CA3AF]"
                }`}
              >
                {isSentBack ? (
                  <RotateCcw className="h-3.5 w-3.5" />
                ) : isCompleted ? (
                  <Check className="h-3.5 w-3.5" />
                ) : isCurrent ? (
                  <Clock className="h-3.5 w-3.5" />
                ) : (
                  <Circle className="h-3.5 w-3.5" />
                )}
              </div>
              <p
                className={`mt-2 truncate text-[11px] font-medium ${
                  isCompleted ? "text-[#080D69]" : "text-[#9CA3AF]"
                }`}
              >
                {step.title}
              </p>
              <p className="mt-0.5 whitespace-nowrap text-[9px] text-[#9CA3AF]">
                {isCompleted
                  ? step.completedAt
                    ? formatTime(step.completedAt)
                    : // Passed without a record, e.g. the Owner closed the task directly.
                      "Skipped"
                  : "Pending"}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
