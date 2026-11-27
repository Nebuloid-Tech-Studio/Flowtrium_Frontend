"use client";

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
import ProjectsPagination from "@/components/projects/ProjectsPagination";
import Avatar from "@/components/ui/Avatar";
import type { TaskFilterOption } from "@/hooks/use-task-filter-options";
import { displayStatus, lifecycleProgress } from "@/lib/task-lifecycle";
import type { TaskListItem, TaskType } from "@/types/task";
import TaskFilterTabs from "./TaskFilterTabs";
import TaskProgressBar from "./TaskProgressBar";
import { shouldOpenFromRowClick, shouldOpenFromRowKey } from "@/lib/row-navigation";

const priorityOptions: TaskFilterOption[] = [
  { id: "URGENT", name: "Urgent" },
  { id: "HIGH", name: "High" },
  { id: "MEDIUM", name: "Medium" },
  { id: "LOW", name: "Low" },
];

const typeOptions: { id: TaskType | "ALL"; name: string }[] = [
  { id: "TASK", name: "Tasks" },
  { id: "SUBTASK", name: "Subtasks" },
  { id: "ALL", name: "All" },
];

interface TaskDataTableProps {
  tasks: TaskListItem[];
  loading: boolean;
  error: string | null;
  page: number;
  totalPages: number;
  search: string;
  selectedStatus: string;
  statuses: { id: string; name: string; color: string }[];
  statusCounts: Record<string, number>;
  projects: TaskFilterOption[];
  departments: TaskFilterOption[];
  assignees: TaskFilterOption[];
  projectFilter: string;
  departmentFilter: string;
  priorityFilter: string;
  assigneeFilter: string;
  typeFilter: TaskType | "ALL";
  canCreate: boolean;
  onSearchChange: (search: string) => void;
  onStatusChange: (status: string) => void;
  onProjectChange: (value: string) => void;
  onDepartmentChange: (value: string) => void;
  onPriorityChange: (value: string) => void;
  onAssigneeChange: (value: string) => void;
  onTypeChange: (value: TaskType | "ALL") => void;
  onPageChange: (page: number) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string) => void;
  onView: (task: TaskListItem) => void;
  onAddTask: () => void;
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

function formatDeadline(deadline: string): {
  date: string;
  isOverdue: boolean;
  daysText: string;
} {
  const d = new Date(deadline);
  const date = d.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const daysRemaining = Math.ceil(
    (d.getTime() - Date.now()) / (1000 * 60 * 60 * 24),
  );
  const isOverdue = daysRemaining < 0;
  const daysText = isOverdue
    ? `${Math.abs(daysRemaining)}d overdue`
    : daysRemaining === 0
      ? "Due today"
      : `${daysRemaining}d left`;
  return { date, isOverdue, daysText };
}

export default function TaskDataTable({
  tasks,
  loading,
  error,
  page,
  totalPages,
  search,
  selectedStatus,
  statuses,
  statusCounts,
  projects,
  departments,
  assignees,
  projectFilter,
  departmentFilter,
  priorityFilter,
  assigneeFilter,
  typeFilter,
  canCreate,
  onSearchChange,
  onStatusChange,
  onProjectChange,
  onDepartmentChange,
  onPriorityChange,
  onAssigneeChange,
  onTypeChange,
  onPageChange,
  onDelete,
  onEdit,
  onView,
  onAddTask,
}: TaskDataTableProps) {
  const [sorting] = useState([]);

  const columns: ColumnDef<TaskListItem>[] = useMemo(
    () => [
      {
        accessorKey: "title",
        header: "Task",
        cell: ({ row }) => {
          const task = row.original;
          return (
            <div className="min-w-0">
              <p className="text-sm font-medium text-[#111827] truncate">
                {task.title}
              </p>
              {task.description && (
                <p className="text-xs text-[#6B7280] truncate max-w-[200px]">
                  {task.description}
                </p>
              )}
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
          const { date, isOverdue } = formatDeadline(deadline);
          return (
            <div className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-[#6B7280]" />
              <p
                className={`text-xs font-medium ${
                  isOverdue ? "text-[#EF4444]" : "text-[#374151]"
                }`}
              >
                {date}
              </p>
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
          return <StatusBadge status={displayStatus(row.original) ?? row.original.status} />;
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
    [onDelete, onEdit, onView],
  );

  const table = useReactTable({
    data: tasks,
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

    return table.getRowModel().rows.map((row) => {
      // Subtask rows open as a whole; the controls inside a row keep their own behaviour (see lib/row-navigation).
      const opensOnRowClick = row.original.taskType === "SUBTASK";
      return (
      <tr
        key={row.id}
        className={`border-b border-[#F3F4F6] last:border-b-0 h-16 hover:bg-[#FAFBFC] transition-colors${
          opensOnRowClick
            ? " cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#5665F8]"
            : ""
        }`}
        {...(opensOnRowClick
          ? {
              tabIndex: 0,
              onClick: (event: React.MouseEvent<HTMLTableRowElement>) => {
                if (shouldOpenFromRowClick({ target: event.target, row: event.currentTarget })) {
                  onView(row.original);
                }
              },
              onKeyDown: (event: React.KeyboardEvent<HTMLTableRowElement>) => {
                if (shouldOpenFromRowKey({ key: event.key, target: event.target, row: event.currentTarget })) {
                  event.preventDefault();
                  onView(row.original);
                }
              },
            }
          : {})}
      >
        {row.getVisibleCells().map((cell) => (
          <td key={cell.id} className="px-3 py-0">
            {flexRender(cell.column.columnDef.cell, cell.getContext())}
          </td>
        ))}
      </tr>
      );
    });
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.05)]">
      {/* Card Header - Filter Pills */}
      <div className="flex h-14 items-center justify-between border-b border-[#E5E7EB] px-5">
        <h3 className="text-base font-semibold text-[#111827]">All Tasks</h3>
        <TaskFilterTabs
          statuses={statuses}
          selectedStatus={selectedStatus}
          statusCounts={statusCounts}
          onStatusChange={onStatusChange}
        />
      </div>

      {/* Search + Filter Row */}
      <div className="flex h-[52px] items-center justify-between gap-3 border-b border-[#E5E7EB] px-5">
        <div className="flex items-center gap-2">
          <div className="text-xs text-[#6B7280]">
            {!loading &&
              `${tasks.length} ${typeFilter === "SUBTASK" ? "subtasks" : "tasks"}`}
          </div>
          <div className="relative">
            <select
              value={typeFilter}
              onChange={(e) => onTypeChange(e.target.value as TaskType | "ALL")}
              className="h-8 appearance-none rounded-md border border-[#E5E7EB] bg-white pl-3 pr-8 text-xs font-medium text-[#374151] outline-none hover:bg-gray-50 transition-colors"
            >
              {typeOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]" />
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

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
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
