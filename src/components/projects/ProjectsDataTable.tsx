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
  ChevronDown,
  Eye,
  FileText,
  MoreHorizontal,
  Pencil,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import Badge from "@/components/ui/Badge";
import Progress from "@/components/ui/Progress";
import type { Project } from "@/types/projects";
import ProjectsPagination from "./ProjectsPagination";

const statusBadge: Record<string, "success" | "warning" | "danger" | "info"> = {
  "on-track": "success",
  "at-risk": "warning",
  delayed: "danger",
  "on-hold": "info",
  completed: "success",
};

const statusLabel: Record<string, string> = {
  "on-track": "On Track",
  "at-risk": "At Risk",
  delayed: "Delayed",
  "on-hold": "On Hold",
  completed: "Completed",
};

const priorityBadge: Record<string, "high" | "medium" | "low"> = {
  high: "high",
  medium: "medium",
  low: "low",
};

const filterPills = ["All", "Active", "On Hold", "Delayed", "Completed"];

const avatarColors = [
  "#3B82F6",
  "#EF4444",
  "#8B5CF6",
  "#F59E0B",
  "#22C55E",
  "#EC4899",
  "#14B8A6",
  "#6366F1",
];

const placeholderThumbnailColors = [
  "#3B82F6",
  "#8B5CF6",
  "#F59E0B",
  "#22C55E",
  "#EF4444",
  "#EC4899",
];

interface ProjectsDataTableProps {
  projects: Project[];
  loading: boolean;
  error: string | null;
  page: number;
  totalPages: number;
  search: string;
  selectedStatus: string;
  onSearchChange: (search: string) => void;
  onStatusChange: (status: string) => void;
  onPageChange: (page: number) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string) => void;
}

export default function ProjectsDataTable({
  projects,
  loading,
  error,
  page,
  totalPages,
  search,
  selectedStatus,
  onSearchChange,
  onStatusChange,
  onPageChange,
  onDelete,
  onEdit,
}: ProjectsDataTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [rowSelection, setRowSelection] = useState({});

  const columns: ColumnDef<Project>[] = useMemo(
    () => [
      {
        id: "select",
        header: ({ table }) => (
          <input
            type="checkbox"
            checked={table.getIsAllRowsSelected()}
            onChange={table.getToggleAllRowsSelectedHandler()}
            className="h-[14px] w-[14px] rounded border-[#D9DBEA]"
          />
        ),
        cell: ({ row }) => (
          <input
            type="checkbox"
            checked={row.getIsSelected()}
            onChange={row.getToggleSelectedHandler()}
            className="h-[14px] w-[14px] rounded border-[#D9DBEA]"
          />
        ),
        size: 48,
      },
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
                <p className="text-sm font-medium text-[#111827]">
                  {project.name}
                </p>
                <p className="text-xs text-[#6B7280]">{project.type}</p>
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
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#ADB3DF] text-[9px] font-semibold text-[#080D69]">
                {manager.initials}
              </div>
              <span className="text-sm text-[#374151]">{manager.name}</span>
            </div>
          );
        },
        size: 160,
      },
      {
        accessorKey: "team",
        header: "Team",
        cell: ({ row }) => {
          const team = row.original.team;
          const maxVisible = 4;
          const visible = team.slice(0, maxVisible);
          const extra = team.length - maxVisible;
          return (
            <div className="flex items-center">
              <div className="flex">
                {visible.map((member, i) => (
                  <div
                    key={i}
                    className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-white text-[8px] font-semibold text-white"
                    style={{
                      backgroundColor:
                        avatarColors[
                          (member.initials.charCodeAt(0) + i) %
                            avatarColors.length
                        ],
                      marginLeft: i === 0 ? 0 : -8,
                      zIndex: visible.length - i,
                    }}
                  >
                    {member.initials}
                  </div>
                ))}
              </div>
              {extra > 0 && (
                <span className="ml-1.5 text-[11px] text-[#6B7280]">
                  +{extra}
                </span>
              )}
            </div>
          );
        },
        size: 130,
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
        accessorKey: "progress",
        header: "Progress",
        cell: ({ row }) => {
          const progress = row.original.progress;
          return (
            <div className="flex items-center gap-2">
              <Progress
                value={progress}
                className="h-[6px] w-20 rounded-full bg-[#E5E7EB]"
              />
              <span className="text-xs text-[#6B7280]">{progress}%</span>
            </div>
          );
        },
        size: 140,
      },
      {
        accessorKey: "deadline",
        header: "Deadline",
        cell: ({ row }) => {
          const deadline = row.original.deadline;
          const daysRemaining = Math.ceil(
            (new Date(deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24),
          );
          const isOverdue = daysRemaining < 0;
          return (
            <div className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-[#6B7280]" />
              <div>
                <p className="text-xs text-[#374151]">{deadline}</p>
                <p
                  className={`text-[11px] ${
                    isOverdue ? "text-[#EF4444]" : "text-[#6B7280]"
                  }`}
                >
                  {isOverdue
                    ? `${Math.abs(daysRemaining)} days overdue`
                    : daysRemaining === 0
                      ? "Due today"
                      : `${daysRemaining} days left`}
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
                title="View"
              >
                <Eye className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-[#F9FAFB] transition-colors"
                title="Edit"
                onClick={() => onEdit(project.id)}
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-[#F9FAFB] transition-colors"
                title="Delete"
                onClick={() => onDelete(project.id)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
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
        size: 160,
      },
    ],
    [onDelete, onEdit],
  );

  const table = useReactTable({
    data: projects,
    columns,
    state: {
      sorting,
      rowSelection,
    },
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    enableRowSelection: true,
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
                  <div className="h-[14px] w-[14px] rounded bg-gray-200" />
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
                {search
                  ? "Try adjusting your search or filter criteria."
                  : "Create your first project to get started."}
              </p>
            </div>
          </td>
        </tr>
      );
    }

    return table.getRowModel().rows.map((row) => (
      <tr
        key={row.id}
        className="border-b border-[#F3F4F6] last:border-b-0 h-16 hover:bg-[#FAFBFC] transition-colors"
      >
        {row.getVisibleCells().map((cell) => (
          <td key={cell.id} className="px-3 py-0">
            {flexRender(cell.column.columnDef.cell, cell.getContext())}
          </td>
        ))}
      </tr>
    ));
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.05)]">
      {/* Card Header - Filter Pills */}
      <div className="flex h-14 items-center justify-between border-b border-[#E5E7EB] px-5">
        <h3 className="text-base font-semibold text-[#111827]">
          Active Projects
        </h3>
        <div className="flex items-center gap-2">
          {filterPills.map((pill) => (
            <button
              key={pill}
              type="button"
              onClick={() => {
                onStatusChange(pill);
              }}
              className={`inline-flex h-7 items-center rounded-md px-3 text-[11px] font-medium transition-colors ${
                selectedStatus === pill
                  ? "bg-[#1F254A] text-white"
                  : "border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-gray-50"
              }`}
            >
              {pill}
            </button>
          ))}
        </div>
      </div>

      {/* Search + Filter Row */}
      <div className="flex h-[52px] items-center justify-between border-b border-[#E5E7EB] px-5">
        <button
          type="button"
          className="flex h-8 w-20 items-center justify-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white text-xs font-medium text-[#374151] hover:bg-gray-50 transition-colors"
        >
          <ChevronDown className="h-3.5 w-3.5" />
          Filter
        </button>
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
