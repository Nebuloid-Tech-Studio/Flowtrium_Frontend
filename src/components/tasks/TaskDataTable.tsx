"use client";

import { parentWaitingLabel, rowApprovalMark } from "@/lib/approval-indicators";
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  AlertCircle,
  Calendar,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  MoreHorizontal,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import ProjectsPagination from "@/components/projects/ProjectsPagination";
import Avatar from "@/components/ui/Avatar";
import type { TaskFilterOption } from "@/hooks/use-task-filter-options";
import { displayStatus, lifecycleProgress } from "@/lib/task-lifecycle";
import type { TaskListItem } from "@/types/task";
import TaskFilterTabs from "./TaskFilterTabs";
import TaskProgressBar from "./TaskProgressBar";
import { openableRowProps } from "@/lib/row-navigation";
import { rowSeparatorClasses, subtaskRowClasses, tableRowClasses } from "@/lib/row-styles";
import {
  COLLAPSED,
  type Expansion,
  matchingTaskCount,
  openParents,
  subtaskCountLabel,
  toggleParent,
  visibleRows,
} from "@/lib/task-hierarchy";
import { isShownOverdue, statusFiltersFor, TASK_TABS, type TaskListCounts, type TaskTab } from "@/lib/task-list";

const priorityOptions: TaskFilterOption[] = [
  { id: "URGENT", name: "Urgent" },
  { id: "HIGH", name: "High" },
  { id: "MEDIUM", name: "Medium" },
  { id: "LOW", name: "Low" },
];

interface TaskDataTableProps {
  tasks: TaskListItem[];
  loading: boolean;
  error: string | null;
  page: number;
  totalPages: number;
  search: string;
  tab: TaskTab;
  onTabChange: (tab: TaskTab) => void;
  /** Counted across every matching task; null until the first answer. */
  counts: TaskListCounts | null;
  /** Set while search or filters narrow the rows shown: parents with matches are then opened. */
  filterKey: string | null;
  /** The status filter within the tab. */
  selectedStatus: string;
  projects: TaskFilterOption[];
  departments: TaskFilterOption[];
  assignees: TaskFilterOption[];
  projectFilter: string;
  departmentFilter: string;
  priorityFilter: string;
  assigneeFilter: string;
  canCreate: boolean;
  onSearchChange: (search: string) => void;
  onStatusChange: (status: string) => void;
  onProjectChange: (value: string) => void;
  onDepartmentChange: (value: string) => void;
  onPriorityChange: (value: string) => void;
  onAssigneeChange: (value: string) => void;
  onPageChange: (page: number) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string) => void;
  onView: (task: TaskListItem) => void;
  onAddTask: () => void;
  needsMyReview: boolean;
  onNeedsMyReviewChange: (value: boolean) => void;
}


function FilterSelect({
  value,
  onChange,
  options,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  options: TaskFilterOption[];
  placeholder: string;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-8 appearance-none rounded-md border border-[#E5E7EB] bg-white pl-3 pr-8 text-xs font-medium text-[#374151] outline-none hover:bg-gray-50 transition-colors"
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.name}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]" />
    </div>
  );
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function StatusBadge({ status }: { status: { name: string; color: string } }) {
  return (
    <span
      className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium"
      style={{
        backgroundColor: `${status.color}1A`,
        color: status.color,
      }}
    >
      {status.name}
    </span>
  );
}

function formatDate(deadline: string): string {
  return new Date(deadline).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function TaskDataTable({
  tasks,
  loading,
  error,
  page,
  totalPages,
  search,
  tab,
  onTabChange,
  counts,
  filterKey,
  selectedStatus,
  projects,
  departments,
  assignees,
  projectFilter,
  departmentFilter,
  priorityFilter,
  assigneeFilter,
  canCreate,
  onSearchChange,
  onStatusChange,
  onProjectChange,
  onDepartmentChange,
  onPriorityChange,
  onAssigneeChange,
  onPageChange,
  onDelete,
  onEdit,
  onView,
  onAddTask,
  needsMyReview,
  onNeedsMyReviewChange,
}: TaskDataTableProps) {
  const [sorting] = useState([]);
  // Every parent starts collapsed, except that filters open those with matches. Each opens and closes on its own.
  const [expansion, setExpansion] = useState<Expansion>(COLLAPSED);
  const router = useRouter();
  const expanded = useMemo(() => openParents(tasks, expansion, filterKey), [tasks, expansion, filterKey]);
  const treeRows = useMemo(() => visibleRows(tasks, expanded), [tasks, expanded]);
  const rowInfo = useMemo(() => new Map(treeRows.map((row) => [row.task.id, row])), [treeRows]);
  const shownTasks = useMemo(() => treeRows.map((row) => row.task), [treeRows]);

  const columns: ColumnDef<TaskListItem>[] = useMemo(
    () => [
      {
        accessorKey: "title",
        header: "Task",
        cell: ({ row }) => {
          const task = row.original;
          const name = (
            <div className="min-w-0">
              <p className="text-sm font-medium text-[#111827] truncate">
                {rowApprovalMark(task) && (
                  <span
                    role="img"
                    aria-label={`${rowApprovalMark(task)!.label}: waiting for you`}
                    title={`${rowApprovalMark(task)!.label}: waiting for you`}
                    className="mr-1.5 inline-block h-2 w-2 rounded-full bg-[#DC2626] align-middle"
                  />
                )}
                {task.title}
              </p>
              {task.description && (
                <p className="text-xs text-[#6B7280] truncate max-w-[200px]">
                  {task.description}
                </p>
              )}
            </div>
          );
          const info = rowInfo.get(task.id);
          if (info?.depth === 1) {
            // Indented under the parent's name, joined to it by the tree lines. The lines are placed against the cell.
            return (
              <div className="min-w-0 pl-[52px]">
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute left-[22px] top-0 w-px bg-[#A9B6D3] ${
                    info.isLastChild ? "h-1/2" : "-bottom-px"
                  }`}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[22px] top-1/2 h-px w-[34px] bg-[#A9B6D3]"
                />
                <span className="sr-only">Subtask: </span>
                {name}
              </div>
            );
          }
          const badge = task.children
            ? subtaskCountLabel(task.children.length, task.subtaskCount, filterKey !== null)
            : null;
          return (
            <div className="flex min-w-0 items-center gap-1">
              {info && info.childCount > 0 ? (
                <button
                  type="button"
                  onClick={() => setExpansion((current) => toggleParent(current, task.id, filterKey))}
                  aria-expanded={info.expanded}
                  aria-label={`${info.expanded ? "Hide" : "Show"} subtasks of ${task.title}`}
                  className="flex h-6 w-5 shrink-0 items-center justify-center rounded text-[#374151] hover:bg-[#DCE3F3] focus-visible:outline-2 focus-visible:outline-[#5665F8]"
                >
                  {info.expanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </button>
              ) : (
                <span aria-hidden="true" className="w-5 shrink-0" />
              )}
              {info?.expanded && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-px left-[22px] top-[calc(50%+12px)] w-px bg-[#A9B6D3]"
                />
              )}
              {name}
              {badge && (
                <span className="shrink-0 whitespace-nowrap rounded-md bg-[#EEF0FA] px-1.5 py-0.5 text-[10px] font-medium text-[#5F6799]">
                  {badge}
                </span>
              )}
              {/* A subtask whose parent is not open to this person stands alone. */}
              {task.taskType === "SUBTASK" && (
                <span className="shrink-0 rounded-md bg-[#EEF0FA] px-1.5 py-0.5 text-[10px] font-medium text-[#5F6799]">
                  Subtask
                </span>
              )}
              {!!task.subtasksAwaitingReview && task.subtasksAwaitingReview > 0 && (
                <span className="shrink-0 whitespace-nowrap rounded-md bg-[#FEE2E2] px-1.5 py-0.5 text-[10px] font-medium text-[#B91C1C]">
                  {parentWaitingLabel(task.subtasksAwaitingReview)}
                </span>
              )}
              {task.isContext && <span className="sr-only">Shown because a subtask matches</span>}
            </div>
          );
        },
        size: 220,
      },
      {
        accessorKey: "project",
        header: "Project",
        cell: ({ row }) => {
          const project = row.original.project;
          if (!project) {
            return <span className="text-xs text-[#9CA3AF] italic">None</span>;
          }
          return <span className="text-sm text-[#374151]">{project.name}</span>;
        },
        size: 140,
      },
      {
        accessorKey: "assignee",
        header: "Assignee",
        cell: ({ row }) => {
          const assignee = row.original.assignee;
          if (!assignee) {
            return (
              <span className="text-xs text-[#9CA3AF] italic">Unassigned</span>
            );
          }
          return (
            <div className="flex items-center gap-2">
              <Avatar initials={getInitials(assignee.name)} size="sm" />
              <span className="text-sm text-[#374151]">{assignee.name}</span>
            </div>
          );
        },
        size: 150,
      },
      {
        accessorKey: "department",
        header: "Department",
        cell: ({ row }) => {
          const dept = row.original.department;
          if (!dept) {
            return <span className="text-xs text-[#9CA3AF] italic">None</span>;
          }
          return <span className="text-sm text-[#374151]">{dept.name}</span>;
        },
        size: 110,
      },
      {
        accessorKey: "deadline",
        header: "Due Date",
        cell: ({ row }) => {
          const deadline = row.original.deadline;
          if (!deadline) {
            return <span className="text-xs text-[#9CA3AF] italic">TBD</span>;
          }
          const completed = row.original.status.isCompleted === true;
          const isOverdue = isShownOverdue(deadline, completed, new Date().toLocaleDateString("en-CA"));
          return (
            <div className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-[#6B7280]" />
              <div>
                <p
                  className={`text-xs font-medium ${
                    isOverdue ? "text-[#EF4444]" : "text-[#374151]"
                  }`}
                >
                  {formatDate(deadline)}
                </p>
                {completed && row.original.completedLate && (
                  <p className="text-[11px] text-[#6B7280]">Completed late</p>
                )}
              </div>
            </div>
          );
        },
        size: 140,
      },
      {
        accessorKey: "priority",
        header: "Priority",
        cell: ({ row }) => {
          const priority = row.original.priority;
          const label = priority.charAt(0) + priority.slice(1).toLowerCase();
          return (
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${
                priority === "HIGH" || priority === "URGENT"
                  ? "bg-[#EF44441A] text-[#EF4444]"
                  : priority === "MEDIUM"
                    ? "bg-[#F59E0B1A] text-[#F59E0B]"
                    : "bg-[#22C55E1A] text-[#22C55E]"
              }`}
            >
              {label}
            </span>
          );
        },
        size: 90,
      },
      {
        accessorKey: "progress",
        header: "Progress",
        cell: ({ row }) => {
          return <TaskProgressBar value={lifecycleProgress(row.original)} />;
        },
        size: 120,
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
          const task = row.original;
          // The real status always shows. The approval mark is supplementary: it appears only for work this viewer must decide.
          const mark = rowApprovalMark(task);
          return (
            <div className="flex flex-col items-start gap-1">
              <StatusBadge status={displayStatus(task) ?? task.status} />
              {mark && (
                <>
                  <span className="inline-flex items-center text-[11px] font-medium text-[#DC2626]">
                    {mark.label}
                  </span>
                  <button
                    type="button"
                    onClick={() => (mark.kind === "TASK" ? onView(task) : router.push(mark.href))}
                    aria-label={`Review ${task.title}`}
                    className="inline-flex h-7 items-center rounded-md bg-[#030526] px-3 text-[11px] font-medium text-white hover:bg-[#0a0f3a] focus-visible:outline-2 focus-visible:outline-[#5665F8]"
                  >
                    Review
                  </button>
                </>
              )}
            </div>
          );
        },
        size: 110,
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => {
          const task = row.original;
          return (
            <div className="flex items-center gap-1">
              <button
                type="button"
                className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-[#F9FAFB] transition-colors"
                title="View"
                onClick={() => onView(task)}
              >
                <ClipboardCheck className="h-3.5 w-3.5" />
              </button>
              {task.permissions.canEdit && (
                <button
                  type="button"
                  className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-[#F9FAFB] transition-colors"
                  title="Edit"
                  onClick={() => onEdit(task.id)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              )}
              {task.permissions.canDelete && (
                <button
                  type="button"
                  className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-[#F9FAFB] transition-colors"
                  title="Delete"
                  onClick={() => onDelete(task.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-[#F9FAFB] transition-colors"
                title="More"
              >
                <MoreHorizontal className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        },
        size: 140,
      },
    ],
    [onDelete, onEdit, onView, rowInfo, filterKey],
  );

  const table = useReactTable({
    data: shownTasks,
    getRowId: (task) => task.id,
    columns,
    state: {
      sorting,
    },
    getCoreRowModel: getCoreRowModel(),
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
                  className="flex h-12 items-center gap-3 animate-pulse"
                >
                  <div className="h-3 w-32 rounded bg-gray-200" />
                  <div className="h-3 w-20 rounded bg-gray-200 ml-auto" />
                  <div className="h-3 w-16 rounded bg-gray-200 ml-auto" />
                  <div className="h-3 w-16 rounded bg-gray-200 ml-auto" />
                  <div className="h-3 w-20 rounded bg-gray-200 ml-auto" />
                  <div className="h-3 w-8 rounded bg-gray-200 ml-auto" />
                  <div className="h-3 w-8 rounded bg-gray-200 ml-auto" />
                  <div className="h-5 w-14 rounded bg-gray-200 ml-auto" />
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

    if (tasks.length === 0) {
      return (
        <tr>
          <td
            colSpan={columns.length}
            className="h-64 text-center text-sm text-[#6B7280]"
          >
            <div className="flex flex-col items-center justify-center gap-3">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F3F4F6]">
                <ClipboardList className="h-8 w-8 text-[#9CA3AF]" />
              </div>
              <div>
                <p className="text-base font-semibold text-[#111827]">
                  No Tasks Found
                </p>
                <p className="mt-1 text-sm text-[#6B7280]">
                  There are no tasks matching your current filters. Try
                  adjusting your search criteria.
                </p>
              </div>
              {canCreate && (
                <button
                  type="button"
                  onClick={onAddTask}
                  className="mt-2 inline-flex h-9 items-center gap-2 rounded-lg bg-[#030526] px-4 text-sm font-medium text-white hover:bg-[#0a0f3a] transition-colors"
                >
                  <Plus className="h-4 w-4" />
                  Create First Task
                </button>
              )}
            </div>
          </td>
        </tr>
      );
    }

    return table.getRowModel().rows.map((row) => (
      // The whole row opens the task or subtask; the controls inside it keep their own behaviour.
      <tr
        key={row.id}
        className={`h-16 ${rowInfo.get(row.id)?.depth === 1 ? subtaskRowClasses : tableRowClasses}`}
        {...openableRowProps(() => onView(row.original))}
      >
        {row.getVisibleCells().map((cell) => (
          // The title cell anchors the tree lines.
          <td
            key={cell.id}
            className={`${rowSeparatorClasses} px-3 py-0${cell.column.id === "title" ? " relative" : ""}`}
          >
            {flexRender(cell.column.columnDef.cell, cell.getContext())}
          </td>
        ))}
      </tr>
    ));
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.05)]">
      {/* Card Header - Ongoing and Completed, and the status filters within the tab */}
      <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] px-5 py-3">
        <div role="tablist" aria-label="Tasks by progress" className="flex items-center gap-1">
          {TASK_TABS.map(({ key, label }) => (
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
                {counts?.[key] ?? "—"}
              </span>
            </button>
          ))}
        </div>
        <TaskFilterTabs
          statuses={statusFiltersFor(counts, tab)}
          selectedStatus={selectedStatus}
          totalCount={counts?.[tab] ?? 0}
          onStatusChange={onStatusChange}
        />
      </div>

      {/* Search + Filter Row */}
      <div className="flex h-[52px] items-center justify-between gap-3 border-b border-[#E5E7EB] px-5">
        <div className="flex items-center gap-2">
          <div className="text-xs text-[#6B7280]">
            {!loading &&
              `${matchingTaskCount(tasks)} tasks`}
          </div>
          <FilterSelect
            value={projectFilter}
            onChange={onProjectChange}
            options={projects}
            placeholder="Project"
          />
          <FilterSelect
            value={departmentFilter}
            onChange={onDepartmentChange}
            options={departments}
            placeholder="Department"
          />
          <FilterSelect
            value={priorityFilter}
            onChange={onPriorityChange}
            options={priorityOptions}
            placeholder="Priority"
          />
          <FilterSelect
            value={assigneeFilter}
            onChange={onAssigneeChange}
            options={assignees}
            placeholder="Assignee"
          />
          <button
            type="button"
            aria-pressed={needsMyReview}
            onClick={() => onNeedsMyReviewChange(!needsMyReview)}
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
              needsMyReview
                ? "border-[#DC2626] bg-[#FEF2F2] text-[#B91C1C]"
                : "border-[#E5E7EB] bg-white text-[#374151] hover:bg-gray-50"
            }`}
          >
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
            Needs my review
          </button>
        </div>
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
          <input
            type="text"
            placeholder="Search..."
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
                    className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]"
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
