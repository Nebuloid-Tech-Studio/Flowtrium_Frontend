"use client";

import ApprovalsDataTable from "@/components/approvals/ApprovalsDataTable";
import ApprovalsFilterTabs from "@/components/approvals/ApprovalsFilterTabs";
import ApprovalsSummaryCards from "@/components/approvals/ApprovalsSummaryCards";
import TaskReviewsSection from "@/components/approvals/TaskReviewsSection";
import PageHeader from "@/components/navigation/PageHeader";
import { useApprovals } from "@/hooks/use-approvals";
import { useApprovalObligations } from "@/hooks/use-approval-obligations";
import { isFiltered } from "@/lib/approvals-view";

const PAGE_SIZE = 10;

export default function ApprovalsPage() {
  const approvals = useApprovals(PAGE_SIZE);
  // The same obligations the sidebar counts; each section shows its own share of that number.
  const obligations = useApprovalObligations().data;
  const { data, filters } = approvals;
  const filtered = isFiltered(filters);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Approvals"
        subtitle="Task reviews and design approvals waiting for your decision, and where each submitted design stands."
      />

      <section>
        <h2 className="mb-3 text-sm font-semibold text-[#080D69]">Approval Summary</h2>
        <ApprovalsSummaryCards summary={data?.summary} selected={filters.card} onSelect={approvals.chooseCard} />
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold text-[#080D69]">
          Task Reviews{obligations ? ` (${obligations.taskReviews.total})` : ""}
        </h2>
        <TaskReviewsSection />
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold text-[#080D69]">
          Design Approvals{obligations ? ` (${obligations.designApprovals.total})` : ""}
        </h2>
        <ApprovalsFilterTabs
          filters={filters}
          searchInput={approvals.searchInput}
          statusCounts={data?.statusCounts}
          projects={data?.projects ?? []}
          rangeProblem={approvals.rangeProblem}
          filtered={filtered}
          onChange={approvals.change}
          onSearch={approvals.search}
          onClear={approvals.clear}
        />
        {!approvals.rangeProblem && (
          <ApprovalsDataTable
            items={data?.items ?? []}
            loading={approvals.loading}
            error={approvals.error}
            page={filters.page}
            pageSize={PAGE_SIZE}
            total={data?.pagination.total ?? 0}
            totalPages={data?.pagination.totalPages ?? 0}
            filtered={filtered}
            onPageChange={approvals.goToPage}
            onRetry={approvals.retry}
            onClear={approvals.clear}
          />
        )}
      </section>
    </div>
  );
}
