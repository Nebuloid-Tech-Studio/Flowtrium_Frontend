"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ProjectsPagination from "@/components/projects/ProjectsPagination";
import { formatDay, showingRange } from "@/lib/approvals-view";
import { openableRowProps } from "@/lib/row-navigation";
import { rowSeparatorClasses, tableRowClasses } from "@/lib/row-styles";
import { useTaskReviews } from "@/hooks/use-task-reviews";
import type { TaskReviewRow } from "@/services/approvals.service";

const PAGE_SIZE = 10;

const TIMING: Record<TaskReviewRow["timing"], { label: string; className: string } | null> = {
  OVERDUE: { label: "Overdue", className: "bg-[#FEE2E2] text-[#B91C1C]" },
  DUE_TODAY: { label: "Due today", className: "bg-[#FEF3C7] text-[#B45309]" },
  LATER: null,
  NONE: null,
};

/** Where the review is decided: the task's page, or the subtask's page under its parent. */
export function reviewHref(row: Pick<TaskReviewRow, "taskId" | "parentTaskId">): string {
  return row.parentTaskId ? `/tasks/${row.parentTaskId}/subtasks/${row.taskId}` : `/tasks/${row.taskId}`;
}

/**
 * Task reviews the viewer may decide. These are task and subtask approvals, which are not designs, so they appear here
 * even when no design is attached. Each row leads to the review itself.
 */
export default function TaskReviewsSection() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const { data, isPending, isError, error, refetch, isPlaceholderData } = useTaskReviews(page, PAGE_SIZE);
  const items = data?.items ?? [];

  if (isPending) {
    return (
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-8 text-center">
        <div
          role="status"
          aria-label="Loading task reviews"
          className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-[#030526] border-t-transparent"
        />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 text-center">
        <p role="alert" className="text-sm text-[#DC2626]">
          {(error as { message?: string })?.message || "Task reviews could not be loaded."}
        </p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="mt-3 inline-flex h-8 items-center rounded-lg bg-[#030526] px-4 text-xs font-medium text-white hover:bg-[#0a0f3a]"
        >
          Try again
        </button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 text-center">
        <p className="text-sm font-medium text-[#374151]">No task reviews are waiting for you.</p>
        <p className="mt-1 text-xs text-[#6B7280]">Tasks you can approve appear here once they are submitted for review.</p>
      </div>
    );
  }

  const pagination = data?.pagination;
  const shownPage = pagination?.page ?? page;
  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.05)]">
      <div className="overflow-x-auto pb-2">
        <table className="w-full min-w-[720px] border-separate border-spacing-0">
          <thead>
            <tr>
              {["Task", "Project", "Task deadline", "Status", "Action"].map((header) => (
                <th
                  key={header}
                  scope="col"
                  className="border-b border-[#E5E7EB] px-3 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-[#6B7280]"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className={isPlaceholderData ? "opacity-60" : undefined}>
            {items.map((row) => {
              const href = reviewHref(row);
              const open = () => router.push(href);
              const timing = TIMING[row.timing];
              return (
                <tr
                  key={row.taskId}
                  {...openableRowProps(open)}
                  aria-label={`Review: ${row.title}`}
                  className={tableRowClasses}
                >
                  <td className={`${rowSeparatorClasses} px-3 py-3 align-middle`}>
                    <span className="flex items-center gap-2">
                      <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-[#DC2626]" />
                      <span className="break-words text-sm font-medium text-[#111827]">{row.title}</span>
                    </span>
                    {row.parentTaskId && (
                      <span className="block pl-4 text-[10px] text-[#6B7280]">Subtask</span>
                    )}
                  </td>
                  <td className={`${rowSeparatorClasses} px-3 py-3 align-middle text-xs text-[#374151]`}>
                    {row.projectName ?? "—"}
                  </td>
                  <td className={`${rowSeparatorClasses} whitespace-nowrap px-3 py-3 align-middle text-xs text-[#374151]`}>
                    {formatDay(row.deadline)}
                  </td>
                  <td className={`${rowSeparatorClasses} px-3 py-3 align-middle`}>
                    {timing ? (
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium ${timing.className}`}>
                        {timing.label}
                      </span>
                    ) : (
                      <span className="text-xs text-[#6B7280]">Approval required</span>
                    )}
                  </td>
                  <td className={`${rowSeparatorClasses} px-3 py-3 align-middle`}>
                    <button
                      type="button"
                      onClick={open}
                      aria-label={`Review ${row.title}`}
                      className="inline-flex h-7 items-center whitespace-nowrap rounded-md bg-[#030526] px-3 text-[11px] font-medium text-white hover:bg-[#0a0f3a]"
                    >
                      Review
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {pagination && pagination.totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EEF0FA] px-4 py-2">
          <p className="text-xs text-[#6B7280]">
            {showingRange(shownPage, pagination.limit, pagination.total)}
          </p>
          <ProjectsPagination page={shownPage} totalPages={pagination.totalPages} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
}
