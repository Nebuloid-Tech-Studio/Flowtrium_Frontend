"use client";

import { Search, X } from "lucide-react";
import type { ApprovalFilters, changeFilters } from "@/lib/approvals-view";
import type { ApprovalSort, ApprovalView, DeliverableApprovalState } from "@/types/deliverable";

interface ApprovalsFilterTabsProps {
  filters: ApprovalFilters;
  searchInput: string;
  statusCounts: Record<string, number> | undefined;
  projects: Array<{ id: string; name: string }>;
  rangeProblem: string | null;
  filtered: boolean;
  onChange: (change: Parameters<typeof changeFilters>[1]) => void;
  onSearch: (value: string) => void;
  onClear: () => void;
}

const VIEWS: Array<{ id: ApprovalView; label: string }> = [
  { id: "ALL", label: "All approvals" },
  { id: "MY_REVIEWS", label: "My reviews" },
  { id: "MY_SUBMISSIONS", label: "My submissions" },
];

const STATUSES: Array<{ id: "ALL" | DeliverableApprovalState; label: string }> = [
  { id: "ALL", label: "All" },
  { id: "PENDING_APPROVAL", label: "Pending" },
  { id: "APPROVED", label: "Approved" },
  { id: "CHANGES_REQUESTED", label: "Changes requested" },
  { id: "REJECTED", label: "Rejected" },
];

const SORTS: Array<{ id: ApprovalSort; label: string }> = [
  { id: "NEWEST", label: "Newest submission" },
  { id: "OLDEST", label: "Oldest submission" },
  { id: "URGENCY", label: "Review urgency" },
];

const CONTROL =
  "h-9 rounded-lg border border-[#E5E7EB] bg-white px-3 text-xs text-[#374151] focus:border-[#5665F8] focus:outline-none focus:ring-1 focus:ring-[#5665F8]";

export default function ApprovalsFilterTabs({
  filters,
  searchInput,
  statusCounts,
  projects,
  rangeProblem,
  filtered,
  onChange,
  onSearch,
  onClear,
}: ApprovalsFilterTabsProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-5 overflow-x-auto border-b border-[#EEF0FA]">
        {VIEWS.map((view) => (
          <button
            key={view.id}
            type="button"
            aria-pressed={filters.view === view.id}
            onClick={() => onChange({ view: view.id })}
            className={`-mb-px whitespace-nowrap border-b-2 px-0.5 pb-2 text-[13px] font-medium ${
              filters.view === view.id
                ? "border-[#5665F8] text-[#080D69]"
                : "border-transparent text-[#6B7280] hover:text-[#080D69]"
            }`}
          >
            {view.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <label className="relative min-w-[220px] flex-1">
          <span className="sr-only">Search by design, task or project</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]" />
          <input
            type="search"
            value={searchInput}
            maxLength={200}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search by design, task or project"
            className={`${CONTROL} w-full pl-9`}
          />
        </label>
        <select
          aria-label="Project"
          value={filters.projectId}
          onChange={(e) => onChange({ projectId: e.target.value })}
          className={`${CONTROL} max-w-[220px]`}
        >
          <option value="">All projects</option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-1.5 text-xs text-[#6B7280]">
          Submitted from
          <input
            type="date"
            value={filters.submittedFrom}
            onChange={(e) => onChange({ submittedFrom: e.target.value })}
            className={CONTROL}
          />
        </label>
        <label className="flex items-center gap-1.5 text-xs text-[#6B7280]">
          to
          <input
            type="date"
            value={filters.submittedTo}
            onChange={(e) => onChange({ submittedTo: e.target.value })}
            className={CONTROL}
          />
        </label>
        <select
          aria-label="Sort by"
          value={filters.sort}
          onChange={(e) => onChange({ sort: e.target.value as ApprovalSort })}
          className={CONTROL}
        >
          {SORTS.map((sort) => (
            <option key={sort.id} value={sort.id}>
              {sort.label}
            </option>
          ))}
        </select>
        {filtered && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex h-9 items-center gap-1 rounded-lg px-2 text-xs font-medium text-[#5665F8] hover:underline"
          >
            <X className="h-3.5 w-3.5" />
            Clear filters
          </button>
        )}
      </div>

      {rangeProblem && (
        <p role="alert" className="text-xs font-medium text-[#DC2626]">
          {rangeProblem}
        </p>
      )}

      <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
        {STATUSES.map((status) => {
          // A selected card is its own filter, so no status is shown as chosen beside it.
          const chosen = !filters.card && filters.status === status.id;
          return (
            <button
              key={status.id}
              type="button"
              aria-pressed={chosen}
              onClick={() => onChange({ status: status.id })}
              className={`inline-flex h-7 items-center whitespace-nowrap rounded-md px-3 text-[11px] font-medium transition-colors ${
                chosen
                  ? "bg-[#1F254A] text-white"
                  : "border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-gray-50"
              }`}
            >
              {status.label}
              {!filters.card && statusCounts && (
                <span className="ml-1.5 text-[10px] opacity-70">{statusCounts[status.id] ?? 0}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
