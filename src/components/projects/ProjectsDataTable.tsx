"use client";

import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  type SortingState,
  useReactTable,
} from "@tanstack/react-table";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  FileText,
  Pencil,
  RotateCcw,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import {
  canMarkComplete,
  canReopen,
  ONGOING_FILTERS,
  PROJECT_TABS,
  type ProjectLifecycle,
} from "@/lib/project-lifecycle";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { openableRowProps } from "@/lib/row-navigation";
import AddTaskFromProject from "./details/AddTaskFromProject";
import { rowSeparatorClasses, tableRowClasses } from "@/lib/row-styles";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import type { Project } from "@/types/projects";
import { useApprovalObligations } from "@/hooks/use-approval-obligations";
import {
  projectApprovalsHref,
  projectReviewCount,
  projectWaitingLabel,
} from "@/lib/approval-indicators";
import ProjectsPagination from "./ProjectsPagination";

const statusBadge: Record<string, "success" | "warning" | "danger" | "info"> = {
  "on-track": "success",
  "at-risk": "warning",
  delayed: "danger",
  "on-hold": "info",
  completed: "success",
  draft: "info",
  archived: "info",
};

const statusLabel: Record<string, string> = {
  "on-track": "On Track",
  "at-risk": "At Risk",
  delayed: "Delayed",
  "on-hold": "On Hold",
  completed: "Completed",
  draft: "Draft",
  archived: "Archived",
};

const rowClasses = `h-16 ${tableRowClasses}`;
const cellClasses = `${rowSeparatorClasses} px-3 py-0`;

// The pinned actions column has its own background, so it follows the row's tint.
const pinnedCellClasses =
  "sticky right-0 bg-white shadow-[-6px_0_6px_-6px_rgba(16,24,40,0.15)] transition-colors duration-150 " +
  "motion-reduce:transition-none group-hover:bg-[#EAF0FC] group-focus-visible:bg-[#EAF0FC]";

const priorityBadge: Record<string, "high" | "medium" | "low"> = {
  high: "high",
  medium: "medium",
  low: "low",
};

const placeholderThumbnailColors = [
  "#3B82F6",
  "#8B5CF6",
  "#F59E0B",
  "#22C55E",
  "#EF4444",
  "#EC4899",
];

function formatDeadline(deadline: string | null): {
  date: string;
  countdown: string;
  isOverdue: boolean;
} | null {
  if (!deadline) return null;

  const parsed = new Date(deadline);
  if (Number.isNaN(parsed.getTime())) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const deadlineDate = new Date(parsed);
  deadlineDate.setHours(0, 0, 0, 0);

  const diffMs = deadlineDate.getTime() - today.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  const formatted = parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  let countdown: string;
  if (diffDays < 0) {
    countdown = `${Math.abs(diffDays)} ${Math.abs(diffDays) === 1 ? "day" : "days"} overdue`;
  } else if (diffDays === 0) {
    countdown = "Due today";
  } else if (diffDays === 1) {
    countdown = "1 day left";
  } else {
    countdown = `${diffDays} days left`;
  }

  return {
    date: formatted,
    countdown,
    isOverdue: diffDays < 0,
  };
}

interface ProjectsDataTableProps {
  projects: Project[];
  loading: boolean;
  error: string | null;
  page: number;
  totalPages: number;
  search: string;
  tab: ProjectLifecycle;
  onTabChange: (tab: ProjectLifecycle) => void;
  /** Projects in each tab across all the viewer may open; undefined until counted. */
  tabCounts?: Record<ProjectLifecycle, number>;
  /** The filter within the Ongoing tab. */
  selectedStatus: string;
  onSearchChange: (search: string) => void;
  onStatusChange: (status: string) => void;
  /** "" for all priorities, otherwise URGENT, HIGH, MEDIUM or LOW. */
  priority?: string;
  onPriorityChange?: (priority: string) => void;
  onPageChange: (page: number) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string) => void;
  onView: (id: string) => void;
  onComplete?: (id: string) => void;
  onReopen?: (id: string) => void;
  /** Whether the viewer may edit (and complete) this project, and whether they may delete projects. */
  canEdit: (project: Project) => boolean;
  canDelete: boolean;
}

export default function ProjectsDataTable({
  projects,
  loading,
  error,
  page,
  totalPages,
  search,
  tab,
  onTabChange,
  tabCounts,
  selectedStatus,
  onSearchChange,
  onStatusChange,
  priority = "",
  onPriorityChange,
  onPageChange,
  onDelete,
  onEdit,
  onView,
  onComplete,
  onReopen,
  canEdit,
  canDelete,
}: ProjectsDataTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const router = useRouter();
  // One shared answer for every row: the same obligations the sidebar counts, read per project. No request per project.
  const obligations = useApprovalObligations().data;
  const openProject = (id: string) => router.push(`/projects/${id}`);

  const columns: ColumnDef<Project>[] = useMemo(
    () => [
      {
        accessorKey: "name",
        header: "Project Name",
        cell: ({ row }) => {
          const project = row.original;
          const colorIdx =
            project.name.length % placeholderThumbnailColors.length;
          return (
            <div className="flex items-center gap-3">
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[10px] font-semibold text-white"
                style={{
                  backgroundColor: placeholderThumbnailColors[colorIdx],
                }}
              >
                {project.name.charAt(0)}
              </div>
              <div className="min-w-0">
                <Link
                  href={`/projects/${project.id}`}
                  className="block truncate text-sm font-medium text-[#111827] hover:text-[#5665F8] hover:underline"
                >
                  {project.name}
                </Link>
                <p className="text-xs text-[#6B7280]">{project.type}</p>
                {(() => {
                  const waiting = projectReviewCount(obligations?.byProject, project.id);
                  if (waiting <= 0) return null;
                  return (
                    <Link
                      href={projectApprovalsHref(project.id)}
                      aria-label={`${waiting} waiting for your review in ${project.name}`}
                      className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-[#FEE2E2] px-2 py-0.5 text-[10px] font-semibold text-[#B91C1C] hover:bg-[#FECACA]"
                    >
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
                      {projectWaitingLabel(waiting)}
                    </Link>
                  );
                })()}
              </div>
            </div>
          );
        },
        size: 220,
      },
      {
        accessorKey: "manager",
        header: "Manager",
        cell: ({ row }) => {
          const manager = row.original.manager;
          return (
            <div className="flex items-center gap-2">
              <Avatar initials={manager.initials} size="sm" />
              <span className="text-sm text-[#374151]">{manager.name}</span>
            </div>
          );
        },
        size: 160,
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
          const status = row.original.status;
          return (
            <Badge variant={statusBadge[status] || "info"}>
              {statusLabel[status] || status}
            </Badge>
          );
        },
        size: 100,
      },
      {
        accessorKey: "deadline",
        header: "Deadline",
        cell: ({ row }) => {
          const deadline = row.original.deadline;
          const info = formatDeadline(deadline);

          if (!info) {
            return (
              <div className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 shrink-0 text-[#6B7280]" />
                <div>
                  <p className="text-xs text-[#6B7280]">No deadline</p>
                </div>
              </div>
            );
          }

          return (
            <div className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-[#6B7280]" />
              <div>
                <p className="text-xs text-[#374151]">{info.date}</p>
                <p
                  className={`text-[11px] ${
                    info.isOverdue ? "text-[#EF4444]" : "text-[#6B7280]"
                  }`}
                >
                  {info.countdown}
                </p>
              </div>
            </div>
          );
        },
        size: 150,
      },
      {
        accessorKey: "priority",
        header: "Priority",
        cell: ({ row }) => {
          const priority = row.original.priority;
          return (
            <Badge variant={priorityBadge[priority] || "low"}>
              {priority.charAt(0).toUpperCase() + priority.slice(1)}
            </Badge>
          );
        },
        size: 90,
      },
      {
        accessorKey: "files",
        header: "Files",
        cell: ({ row }) => {
          const files = row.original.files;
          return (
            <div className="flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5 shrink-0 text-[#6B7280]" />
              <span className="text-sm text-[#374151]">{files}</span>
            </div>
          );
        },
        size: 80,
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => {
          const project = row.original;
          return (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-[#F9FAFB] transition-colors"
                title="Review"
                onClick={() => onView(project.id)}
              >
                <ClipboardCheck className="h-3.5 w-3.5" />
              </button>
              {onComplete && canEdit(project) && canMarkComplete(project.status) && (
                <button
                  type="button"
                  className="inline-flex h-8 items-center gap-1 rounded-md bg-[#030526] px-2.5 text-[11px] font-medium text-white hover:bg-[#0a0f3a] transition-colors"
                  onClick={() => onComplete(project.id)}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Mark complete
                </button>
              )}
              {onReopen && canEdit(project) && canReopen(project.status) && (
                <button
                  type="button"
                  className="inline-flex h-8 items-center gap-1 rounded-md border border-[#D8DCE8] bg-white px-2.5 text-[11px] font-medium text-[#374151] hover:bg-gray-50 transition-colors"
                  onClick={() => onReopen(project.id)}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reopen Project
                </button>
              )}
              {canEdit(project) && (
                <button
                  type="button"
                  className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-[#F9FAFB] transition-colors"
                  title="Edit"
                  onClick={() => onEdit(project.id)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              )}
              {canDelete && (
                <button
                  type="button"
                  className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-[#F9FAFB] transition-colors"
                  title="Delete"
                  onClick={() => onDelete(project.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
              {/* Last, on the far right: a task created here is always in this project. Shown only where the server allows it. */}
              <AddTaskFromProject projectId={project.id} compact />
            </div>
          );
        },
        size: 260,
      },
    ],
    [onComplete, onReopen, onDelete, onEdit, onView, canEdit, canDelete, obligations],
  );

  const table = useReactTable({
    data: projects,
    columns,
    state: {
      sorting,
    },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  function renderBody() {
    if (loading) {
      return (
        <tr>
          <td colSpan={columns.length} className="px-3 py-8">
            <div className="flex flex-col gap-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="flex h-10 items-center gap-3 animate-pulse"
                >
                  <div className="flex items-center gap-3 flex-1">
                    <div className="h-8 w-8 rounded-md bg-gray-200" />
                    <div className="h-3 w-32 rounded bg-gray-200" />
                  </div>
                  <div className="h-3 w-20 rounded bg-gray-200 ml-auto" />
                  <div className="h-3 w-16 rounded bg-gray-200 ml-auto" />
                  <div className="h-5 w-14 rounded bg-gray-200 ml-auto" />
                  <div className="h-3 w-16 rounded bg-gray-200 ml-auto" />
                  <div className="h-3 w-16 rounded bg-gray-200 ml-auto" />
                  <div className="h-5 w-14 rounded bg-gray-200 ml-auto" />
                  <div className="h-3 w-8 rounded bg-gray-200 ml-auto" />
                  <div className="flex gap-1 ml-auto">
                    <div className="h-8 w-8 rounded-md bg-gray-200" />
                    <div className="h-8 w-8 rounded-md bg-gray-200" />
                    <div className="h-8 w-8 rounded-md bg-gray-200" />
                  </div>
                </div>
              ))}
            </div>
          </td>
        </tr>
      );
    }

    if (error) {
      return (
        <tr>
          <td
            colSpan={columns.length}
            className="h-32 text-center text-sm text-[#6B7280]"
          >
            <div className="flex flex-col items-center justify-center gap-2">
              <AlertCircle className="h-8 w-8 text-[#EF4444]" />
              <p className="text-sm font-medium text-[#EF4444]">{error}</p>
              <p className="text-xs text-[#9CA3AF]">Please try again.</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-1 inline-flex items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#374151] hover:bg-gray-50 transition-colors"
              >
                <RefreshCw className="h-3 w-3" />
                Retry
              </button>
            </div>
          </td>
        </tr>
      );
    }

    if (projects.length === 0) {
      return (
        <tr>
          <td
            colSpan={columns.length}
            className="h-32 text-center text-sm text-[#6B7280]"
          >
            <div className="flex flex-col items-center justify-center gap-2">
              <FileText className="h-8 w-8 text-[#D9DBEA]" />
              <p className="text-sm font-medium text-[#6B7280]">
                No projects found.
              </p>
              <p className="text-xs text-[#9CA3AF]">
                {search || priority || selectedStatus !== "All"
                  ? "Try adjusting your search or filter criteria."
                  : tab === "completed"
                    ? "Projects appear here once they are marked complete."
                    : tab === "archived"
                      ? "Projects appear here once they are archived."
                      : "Create a project to get started."}
              </p>
            </div>
          </td>
        </tr>
      );
    }

    return table.getRowModel().rows.map((row) => (
      // The row stays a table row; the project name inside it remains the link that assistive technology announces.
      <tr
        key={row.id}
        className={rowClasses}
        {...openableRowProps(() => openProject(row.original.id))}
      >
        {row.getVisibleCells().map((cell) => (
          <td
            key={cell.id}
            className={
              cell.column.id === "actions" ? `${cellClasses} ${pinnedCellClasses}` : cellClasses
            }
          >
            {flexRender(cell.column.columnDef.cell, cell.getContext())}
          </td>
        ))}
      </tr>
    ));
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.05)]">
      {/* Card Header - Lifecycle tabs, and the status filters within Ongoing */}
      <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] px-5 py-3">
        <div role="tablist" aria-label="Projects by progress" className="flex items-center gap-1">
          {PROJECT_TABS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => onTabChange(key)}
              className={`inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-[13px] font-semibold transition-colors ${
                tab === key ? "bg-[#EEF0FF] text-[#080D69]" : "text-[#6B7280] hover:bg-gray-50"
              }`}
            >
              {label}
              <span className="rounded-full bg-white px-1.5 text-[11px] font-medium text-[#6B7280] ring-1 ring-[#E5E7EB]">
                {tabCounts?.[key] ?? "—"}
              </span>
            </button>
          ))}
        </div>
        {tab === "ongoing" && (
          <div className="flex flex-wrap items-center gap-2">
            {ONGOING_FILTERS.map(({ label }) => (
              <button
                key={label}
                type="button"
                aria-pressed={selectedStatus === label}
                onClick={() => {
                  onStatusChange(label);
                }}
                className={`inline-flex h-7 items-center rounded-md px-3 text-[11px] font-medium transition-colors ${
                  selectedStatus === label
                    ? "bg-[#1F254A] text-white"
                    : "border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-gray-50"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Search + Filter Row */}
      <div className="flex h-[52px] items-center justify-between border-b border-[#E5E7EB] px-5">
        <div className="relative">
          <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]" />
          <select
            value={priority}
            onChange={(e) => onPriorityChange?.(e.target.value)}
            aria-label="Filter by priority"
            className={`h-8 appearance-none rounded-md border bg-white pl-3 pr-7 text-xs font-medium outline-none transition-colors hover:bg-gray-50 focus:border-[#080D69] ${
              priority ? "border-[#080D69] text-[#080D69]" : "border-[#E5E7EB] text-[#374151]"
            }`}
          >
            <option value="">All priorities</option>
            <option value="URGENT">Urgent</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
        </div>
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => {
              onSearchChange(e.target.value);
            }}
            className="h-8 w-60 rounded-md border border-[#E5E7EB] pl-9 pr-3 text-xs text-[#374151] outline-none placeholder:text-[#6B7280] focus:border-[#080D69]"
          />
        </div>
      </div>

      {/* Table. The space below leaves room for the last row's shadow. */}
      <div className="overflow-x-auto pb-1.5">
        <table className="w-full border-separate border-spacing-0">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="bg-[#F9FAFB]">
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className={`px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] ${
                      header.column.id === "actions"
                        ? "sticky right-0 bg-[#F9FAFB]"
                        : ""
                    }`}
                    style={{ width: header.getSize() }}
                  >
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext(),
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>{renderBody()}</tbody>
        </table>
      </div>

      {/* Pagination */}
      {!loading && !error && (
        <div className="border-t border-[#E5E7EB]">
          <ProjectsPagination
            page={page}
            totalPages={totalPages}
            onPageChange={onPageChange}
          />
        </div>
      )}
    </div>
  );
}
