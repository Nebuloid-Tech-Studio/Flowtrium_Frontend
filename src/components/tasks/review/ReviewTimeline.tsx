"use client";

import { Check, RotateCcw } from "lucide-react";
import {
  buildWorkflowProgress,
  reviewHistory,
  type ReviewStage,
  type WorkflowStage,
  type WorkflowStageState,
} from "@/lib/review-workflow";
import type { ReviewTimelineStep, TaskStatusInfo } from "@/types/task";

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

const SEGMENT_STYLE: Record<WorkflowStageState, string> = {
  done: "bg-[#22C55E] text-white",
  active: "bg-[#3B82F6] text-white",
  revision: "bg-[#F59E0B] text-white",
  upcoming: "bg-[#E5E7EB] text-[#9CA3AF]",
};

const STATE_WORD: Record<WorkflowStageState, string> = {
  done: "completed",
  active: "current stage",
  revision: "revision required",
  upcoming: "upcoming",
};

/** Depth of the chevron point and notch, in px. Adjacent segments leave a white chevron-shaped gap between them. */
const CHEVRON_DEPTH = 14;

function chevronClip(first: boolean, last: boolean): string {
  const d = `${CHEVRON_DEPTH}px`;
  const points = ["0 0", last ? "100% 0" : `calc(100% - ${d}) 0`];
  if (!last) points.push("100% 50%");
  points.push(last ? "100% 100%" : `calc(100% - ${d}) 100%`, "0 100%");
  if (!first) points.push(`${d} 50%`);
  return `polygon(${points.join(", ")})`;
}

function detailFor(stage: WorkflowStage, sentBackAt: string | null): string {
  if (stage.state === "revision") return sentBackAt ? `Sent back ${formatTime(sentBackAt)}` : "Changes requested";
  if (stage.state === "active") return stage.completedAt ? formatTime(stage.completedAt) : "In progress";
  if (stage.state === "upcoming") return "Upcoming";
  return stage.completedAt ? formatTime(stage.completedAt) : "Done";
}

/**
 * The task's workflow as a segmented bar, with the stage labels and dates underneath.
 * It is informational only: the stage labels and their states are the text screen readers get, and the bar is hidden from them.
 */
export default function ReviewTimeline({
  steps,
  status,
  assignee,
  reviewStages,
  currentReviewStage,
}: {
  steps: ReviewTimelineStep[];
  status?: TaskStatusInfo | null;
  assignee?: unknown | null;
  /** Approval stages in order, when the review has more than one. */
  reviewStages?: ReviewStage[];
  currentReviewStage?: string | null;
}) {
  const progress = buildWorkflowProgress({
    status,
    assignee,
    steps,
    reviewStages,
    currentReviewStage,
  });
  const history = reviewHistory(steps);
  const count = progress.stages.length;
  const columns = { gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` };
  // The floating percentage sits over the active stage, or over the last stage once the task is completed.
  const bubbleIndex = progress.activeIndex >= 0 ? progress.activeIndex : count - 1;
  const bubbleLeft = `${((bubbleIndex + 0.5) / count) * 100}%`;

  return (
    <section
      aria-labelledby="review-timeline-title"
      className="rounded-xl border border-[#D9DBEA] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 id="review-timeline-title" className="text-sm font-semibold text-[#080D69]">
          Review Timeline
        </h3>
        <p className="text-xs text-[#5F6799]">{progress.summary}</p>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[560px]">
          <div className="relative pt-8">
            <div
              className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-md bg-[#080D69] px-2 py-0.5 text-[11px] font-semibold text-white"
              style={{ left: bubbleLeft }}
              aria-hidden="true"
            >
              {progress.percent}%
            </div>
            <div
              aria-hidden="true"
              className="grid h-11 overflow-hidden rounded-xl bg-white"
              style={columns}
            >
              {progress.stages.map((stage, i) => (
                <div
                  key={stage.key}
                  className={`relative flex items-center justify-center ${SEGMENT_STYLE[stage.state]}`}
                  style={{ clipPath: chevronClip(i === 0, i === count - 1) }}
                >
                  {stage.state === "done" && <Check className="h-4 w-4" />}
                  {stage.state === "revision" && <RotateCcw className="h-4 w-4" />}
                  {stage.state === "active" && (
                    <>
                      <span className="absolute inset-0 bg-white/20 motion-safe:animate-pulse" />
                      <span className="relative h-2 w-2 rounded-full bg-white" />
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>

          <ol className="mt-3 grid" style={columns}>
            {progress.stages.map((stage) => {
              const isCurrent = stage.state === "active" || stage.state === "revision";
              return (
                <li
                  key={stage.key}
                  aria-current={isCurrent ? "step" : undefined}
                  className="flex min-w-0 flex-col items-center px-1 text-center"
                >
                  <p
                    className={`text-[11px] font-medium ${
                      stage.state === "upcoming" ? "text-[#9CA3AF]" : "text-[#080D69]"
                    }`}
                  >
                    {stage.label}
                  </p>
                  <p className="mt-0.5 text-[10px] text-[#9CA3AF]">
                    {detailFor(stage, progress.sentBackAt)}
                  </p>
                  <span className="sr-only">{STATE_WORD[stage.state]}</span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {history.length > 0 && (
        <details className="mt-4 border-t border-[#EEF0FA] pt-3">
          <summary className="cursor-pointer rounded text-xs font-medium text-[#5F6799] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5665F8]">
            Review history ({history.length})
          </summary>
          <ol className="mt-2 space-y-1">
            {history.map((entry, i) => (
              <li key={`${entry.label}-${i}`} className="flex flex-wrap justify-between gap-2 text-[11px]">
                <span className="text-[#080D69]">{entry.label}</span>
                <span className="text-[#9CA3AF]">{formatTime(entry.at)}</span>
              </li>
            ))}
          </ol>
        </details>
      )}
    </section>
  );
}
