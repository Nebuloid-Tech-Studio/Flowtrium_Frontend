"use client";

import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Calendar, CheckCircle2, ExternalLink, File, FileImage, FileText, XCircle } from "lucide-react";
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import ProjectsPagination from "@/components/projects/ProjectsPagination";
import Avatar from "@/components/ui/Avatar";
import BlobImage from "@/components/ui/BlobImage";
import type { ApprovalListItem, DeliverableApprovalState } from "@/types/deliverable";

interface ApprovalsDataTableProps {
  items: ApprovalListItem[];
  loading: boolean;
  error: string | null;
  page: number;
  totalPages: number;
  statusFilter: "ALL" | DeliverableApprovalState;
  onPageChange: (page: number) => void;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function StatusBadge({ status }: { status: DeliverableApprovalState | null }) {
  const config: Record<
    DeliverableApprovalState,
    { label: string; color: string; bg: string }
  > = {
    DRAFT: { label: "Draft", color: "#6B7280", bg: "#6B72801A" },
    PENDING_APPROVAL: { label: "Pending", color: "#F59E0B", bg: "#F59E0B1A" },
    CHANGES_REQUESTED: { label: "Changes Requested", color: "#F97316", bg: "#F973161A" },
    APPROVED: { label: "Approved", color: "#22C55E", bg: "#22C55E1A" },
    REJECTED: { label: "Rejected", color: "#EF4444", bg: "#EF44441A" },
  };
  const c = config[status || "DRAFT"];
  return (
    <span
      className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium"
      style={{ backgroundColor: c.bg, color: c.color }}
    >
      {status === "APPROVED" && <CheckCircle2 className="mr-1 h-2.5 w-2.5" />}
      {status === "REJECTED" && <XCircle className="mr-1 h-2.5 w-2.5" />}
      {status === "PENDING_APPROVAL" && (
        <span className="mr-1 h-1.5 w-1.5 rounded-full" style={{ backgroundColor: c.color }} />
      )}
      {c.label}
    </span>
  );
}

function PriorityBadge({ priority }: { priority: string }) {
  const label = priority.charAt(0) + priority.slice(1).toLowerCase();
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${priority === "HIGH" || priority === "URGENT"
        ? "bg-[#EF44441A] text-[#EF4444]"
        : priority === "MEDIUM"
          ? "bg-[#F59E0B1A] text-[#F59E0B]"
          : "bg-[#22C55E1A] text-[#22C55E]"
        }`}
    >
      {label}
    </span>
  );
}

/** An icon for the file's type, used when there is no picture to show. */
function TypeIcon({ mimeType }: { mimeType: string }) {
  if (mimeType === "application/pdf") {
    return (
      <div className="flex h-10 w-10 flex-col items-center justify-center rounded-lg border border-[#FECACA] bg-[#FEF2F2]" title="PDF">
        <FileText className="h-4 w-4 text-[#DC2626]" />
        <span className="text-[8px] font-bold leading-none text-[#DC2626]">PDF</span>
      </div>
    );
  }
  if (mimeType.startsWith("image/")) {
    return (
      <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E7EB] bg-[#F5F3FF]" title="Image">
        <FileImage className="h-5 w-5 text-[#8B5CF6]" />
      </div>
    );
  }
  return (
    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E7EB] bg-[#F6F7FB]" title="File">
      <File className="h-5 w-5 text-[#6B7280]" />
    </div>
  );
}

function FileThumbnail({ item }: { item: ApprovalListItem }) {
  const url = item.latestVersion?.url;
  const mimeType = item.latestVersion?.mimeType ?? "";

  // Only images get a preview; it is fetched with the sign-in token, and falls back to the
  // image icon if it can't be loaded. PDFs and other files show their type's icon.
  if (url && mimeType.startsWith("image/")) {
    return (
      <div className="h-10 w-10 overflow-hidden rounded-lg border border-[#E5E7EB] bg-[#F6F7FB]">
        <BlobImage
          src={url}
          alt={item.name}
          className="h-full w-full object-cover"
          fallbackClassName="flex h-full w-full items-center justify-center"
          fallback={<TypeIcon mimeType={mimeType} />}
        />
      </div>
    );
  }

  return <TypeIcon mimeType={mimeType} />;
}

function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatTime(dateStr: string | null | undefined): string {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function formatFileSize(bytes: number | null): string {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(0)} MB`;
}

export default function ApprovalsDataTable({
  items,
  loading,
  error,
  page,
  totalPages,
  statusFilter,
  onPageChange,
}: ApprovalsDataTableProps) {
  const router = useRouter();

  const columns: ColumnDef<ApprovalListItem>[] = useMemo(() => {
    const base: ColumnDef<ApprovalListItem>[] = [
      {
        id: "thumbnail",
        header: "",
        cell: ({ row }) => <FileThumbnail item={row.original} />,
        size: 60,
      },
      {
        accessorFn: (row) => row.task.project?.name || "—",
        id: "project",
        header: "Project",
        cell: ({ row }) => {
          const project = row.original.task.project;
          return (
            <span className="text-sm text-[#374151]">
              {project?.name || "—"}
            </span>
          );
        },
        size: 140,
      },
      {
        accessorFn: (row) => `${row.name} ${row.task.title}`,
        id: "task",
        header: "Task",
        cell: ({ row }) => {
          const item = row.original;
          return (
            <div className="min-w-0">
              <p className="text-sm font-medium text-[#111827] truncate">
                {item.name}
              </p>
              <p className="text-xs text-[#6B7280] truncate max-w-[200px]">
                {item.task.title} {item.task.taskType === "SUBTASK" ? "• Subtask" : ""}
              </p>
            </div>
          );
        },
        size: 200,
      },
      {
        accessorFn: (row) => row.latestVersion?.decider,
        id: "reviewer",
        header: () => {
          if (statusFilter === "APPROVED") return "Approved By";
          if (statusFilter === "REJECTED") return "Rejected By";
          if (statusFilter === "PENDING_APPROVAL") return "Approved By";
          return "Approved By";
        },
        cell: ({ row }) => {
          const v = row.original.latestVersion;
          // Only the actual decision actor recorded by approve/reject.
          // Never fall back to the submitter/uploader: pending items have
          // no decider yet and must show "-".
          const user = v?.decider ?? null;
          if (!user) return <span className="text-xs text-[#9CA3AF] italic">—</span>;
          return (
            <div className="flex items-center gap-2">
              <Avatar initials={getInitials(user.name)} size="sm" />
              <div>
                <p className="text-sm text-[#374151]">{user.name}</p>
                <p className="text-[11px] text-[#6B7280]">
                  {user.email}
                </p>
              </div>
            </div>
          );
        },
        size: 160,
      },
      {
        accessorFn: (row) => row.latestVersion?.uploader,
        id: "requestedBy",
        header: () => {
          if (statusFilter === "APPROVED") return "Requested By";
          if (statusFilter === "REJECTED") return "Submitted By";
          return "Submitted by";
        },
        cell: ({ row }) => {
          const v = row.original.latestVersion;
          if (statusFilter === "PENDING_APPROVAL") {
            const date = v?.submittedAt || v?.createdAt;
            return (
              <div className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 shrink-0 text-[#6B7280]" />
                <div>
                  <p className="text-xs font-medium text-[#374151]">
                    {formatDate(date)}
                  </p>
                  <p className="text-[11px] text-[#6B7280]">{formatTime(date)}</p>
                </div>
              </div>
            );
          }
          const user = v?.uploader;
          if (!user) return <span className="text-xs text-[#9CA3AF] italic">—</span>;
          return (
            <div className="flex items-center gap-2">
              <Avatar initials={getInitials(user.name)} size="sm" />
              <div>
                <p className="text-sm text-[#374151]">{user.name}</p>
                <p className="text-[11px] text-[#6B7280]">
                  {row.original.task.description || row.original.task.title}
                </p>
              </div>
            </div>
          );
        },
        size: 160,
      },
      {
        accessorFn: (row) => {
          if (statusFilter === "APPROVED") return row.latestVersion?.decidedAt;
          if (statusFilter === "REJECTED") return row.latestVersion?.decidedAt;
          return row.latestVersion?.submittedAt || row.createdAt;
        },
        id: "date",
        header: () => {
          if (statusFilter === "APPROVED") return "Approved Date";
          if (statusFilter === "REJECTED") return "Rejected Date";
          if (statusFilter === "PENDING_APPROVAL") return "Deadline";
          return "Date";
        },
        cell: ({ row }) => {
          const v = row.original.latestVersion;
          let date: string | null = null;
          if (statusFilter === "APPROVED" || statusFilter === "REJECTED") {
            date = v?.decidedAt || null;
          } else if (statusFilter === "PENDING_APPROVAL") {
            date = row.original.task.deadline;
          } else {
            date = v?.submittedAt || row.original.createdAt;
          }
          return (
            <div className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-[#6B7280]" />
              <p className="text-xs font-medium text-[#374151]">
                {formatDate(date)}
              </p>
            </div>
          );
        },
        size: 140,
      },
      {
        accessorFn: (row) => row.task.priority,
        id: "priority",
        header: "Priority",
        cell: ({ row }) => <PriorityBadge priority={row.original.task.priority} />,
        size: 80,
      },
      {
        accessorFn: (row) => row.approvalStatus,
        id: "status",
        header: "Status",
        cell: ({ row }) => <StatusBadge status={row.original.approvalStatus} />,
        size: 120,
      },
      {
        id: "action",
        header: "Action",
        cell: ({ row }) => (
          <button
            type="button"
            onClick={() =>
              router.push(
                `/approvals/${row.original.taskId}/${row.original.deliverableId}`,
              )
            }
            className="inline-flex h-7 items-center gap-1 rounded-md bg-[#030526] px-3 text-[11px] font-medium text-white hover:bg-[#0a0f3a] transition-colors"
          >
            {row.original.approvalStatus === "PENDING_APPROVAL"
              ? "Review"
              : "Details"}
          </button>
        ),
        size: 80,
      },
    ];

    return base;
  }, [statusFilter]);

  const table = useReactTable({
    data: items,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  if (loading) {
    return (
      <div className="rounded-xl border border-[#E5E7EB] bg-white">
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#030526] border-t-transparent" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-8 text-center">
        <p className="text-sm text-[#EF4444]">{error}</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-12 text-center">
        <FileImage className="mx-auto mb-3 h-10 w-10 text-[#D9DBEA]" />
        <p className="text-sm font-medium text-[#374151]">No approvals found</p>
        <p className="mt-1 text-xs text-[#6B7280]">
          There are no approval items matching your current filters.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.05)]">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="border-b border-[#EEF0FA]">
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-[#6B7280]"
                    style={{ width: header.getSize() }}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                className="border-b border-[#EEF0FA] last:border-0 hover:bg-[#FAFBFC] transition-colors"
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-4 py-3">
                    {flexRender(
                      cell.column.columnDef.cell,
                      cell.getContext(),
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="border-t border-[#EEF0FA] py-3">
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
