"use client";

import ApprovalsDataTable from "@/components/approvals/ApprovalsDataTable";
import ApprovalsFilterTabs from "@/components/approvals/ApprovalsFilterTabs";
import ApprovalsSummaryCards from "@/components/approvals/ApprovalsSummaryCards";
import PageHeader from "@/components/navigation/PageHeader";
import { useApprovals } from "@/hooks/use-approvals";
import type { DeliverableApprovalState } from "@/types/deliverable";

const PAGE_SIZE = 10;

export default function ApprovalsPage() {
  const {
    items,
    loading,
    error,
    page,
    setPage,
    totalPages,
    statusFilter,
    setStatusFilter,
    summary,
    statusCounts,
  } = useApprovals(PAGE_SIZE);

  function handleStatusChange(status: "ALL" | DeliverableApprovalState) {
    setStatusFilter(status);
  }

  function handlePageChange(newPage: number) {
    setPage(newPage);
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Approvals"
        subtitle="Designs waiting for your decision, or, for your own work, where each submitted design stands. Task reviews are on each project's Approvals tab."
      />

      <section>
        <h2 className="mb-3 text-sm font-semibold text-[#080D69]">
          Recent Approvals
        </h2>
        <ApprovalsSummaryCards
          pendingReview={summary.pendingReview}
          dueToday={summary.dueToday}
          overdue={summary.overdue}
        />
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#080D69]">
            All Approvals
          </h2>
        </div>
        <div className="mb-4 flex items-center justify-between">
          <ApprovalsFilterTabs
            selectedStatus={statusFilter}
            statusCounts={statusCounts}
            onStatusChange={handleStatusChange}
          />
        </div>
        <ApprovalsDataTable
          items={items}
          loading={loading}
          error={error}
          page={page}
          totalPages={totalPages}
          statusFilter={statusFilter}
          onPageChange={handlePageChange}
        />
      </section>
    </div>
  );
}
