"use client";

import { File, FileImage, FileText, FileX } from "lucide-react";
import { useRouter } from "next/navigation";
import ProjectsPagination from "@/components/projects/ProjectsPagination";
import BlobImage from "@/components/ui/BlobImage";
import {
  decisionWords,
  formatDay,
  previewKind,
  rowActionLabel,
  showingRange,
  statusPresentation,
} from "@/lib/approvals-view";
import { expiredFileNotice } from "@/lib/design-sections";
import { openableRowProps } from "@/lib/row-navigation";
import { rowSeparatorClasses, tableRowClasses } from "@/lib/row-styles";
import type { ApprovalListItem } from "@/types/deliverable";

interface ApprovalsDataTableProps {
  items: ApprovalListItem[];
  loading: boolean;
  error: string | null;
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  filtered: boolean;
  onPageChange: (page: number) => void;
  onRetry: () => void;
  onClear: () => void;
}

const TILE = "flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg border";

function TypeTile({ kind }: { kind: "pdf" | "image" | "file" }) {
  if (kind === "pdf") {
    return (
      <span className={`${TILE} border-[#FECACA] bg-[#FEF2F2]`} title="PDF">
        <FileText className="h-4 w-4 text-[#DC2626]" />
        <span className="text-[8px] font-bold leading-none text-[#DC2626]">PDF</span>
      </span>
    );
  }
  const Icon = kind === "image" ? FileImage : File;
  return (
    <span className={`${TILE} border-[#E5E7EB] bg-[#F6F7FB]`} title={kind === "image" ? "Image, no preview" : "File"}>
      <Icon className="h-5 w-5 text-[#6B7280]" />
    </span>
  );
}

function Preview({ item }: { item: ApprovalListItem }) {
  const version = item.latestVersion;
  const kind = previewKind(version);

  if (kind === "expired") {
    const notice = expiredFileNotice(version?.fileExpiredAt as string);
    return (
      <span className={`${TILE} border-[#E5E7EB] bg-[#F6F7FB]`} title={notice}>
        <FileX className="h-4 w-4 text-[#6B7280]" />
        <span className="text-[8px] leading-none text-[#6B7280]">Removed</span>
      </span>
    );
  }
  if (kind !== "image") return <TypeTile kind={kind} />;

  // Fetched through the signed-in route, which checks access again; the type's icon stands in if it can't be drawn.
  return (
    <span className="block h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-[#E5E7EB] bg-[#F6F7FB]">
      <BlobImage
        key={version?.id}
        src={version?.url}
        alt={`Preview of ${item.name}`}
        className="h-full w-full object-contain"
        fallbackClassName="flex h-full w-full items-center justify-center"
        fallback={<TypeTile kind="image" />}
      />
    </span>
  );
}

const PRIORITY: Record<string, string> = {
  URGENT: "bg-[#EF44441A] text-[#DC2626]",
  HIGH: "bg-[#EF44441A] text-[#DC2626]",
  MEDIUM: "bg-[#F59E0B1A] text-[#B45309]",
  LOW: "bg-[#22C55E1A] text-[#15803D]",
};

const HEADERS = [
  "Submission",
  "Project",
  "Task",
  "Submitted by",
  "Decision by",
  "Submitted",
  "Task deadline",
  "Priority",
  "Status",
  "Action",
];

const CELL = `px-3 py-3 align-middle ${rowSeparatorClasses}`;

function Panel({ children }: { children: React.ReactNode }) {
  return <div className="rounded-xl border border-[#E5E7EB] bg-white p-10 text-center">{children}</div>;
}

export default function ApprovalsDataTable({
  items,
  loading,
  error,
  page,
  pageSize,
  total,
  totalPages,
  filtered,
  onPageChange,
  onRetry,
  onClear,
}: ApprovalsDataTableProps) {
  const router = useRouter();

  if (error) {
    return (
      <Panel>
        <p role="alert" className="text-sm text-[#DC2626]">
          {error}
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 inline-flex h-8 items-center rounded-lg bg-[#030526] px-4 text-xs font-medium text-white hover:bg-[#0a0f3a]"
        >
          Try again
        </button>
      </Panel>
    );
  }

  if (loading) {
    return (
      <Panel>
        <div
          role="status"
          aria-label="Loading approvals"
          className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#030526] border-t-transparent"
        />
      </Panel>
    );
  }

  if (items.length === 0) {
    return (
      <Panel>
        <FileImage className="mx-auto mb-3 h-10 w-10 text-[#D9DBEA]" />
        <p className="text-sm font-medium text-[#374151]">No approvals found</p>
        <p className="mt-1 text-xs text-[#6B7280]">
          {filtered ? "Nothing matches the filters you chose." : "Submitted designs that need approval appear here."}
        </p>
        {filtered && (
          <button type="button" onClick={onClear} className="mt-3 text-xs font-medium text-[#5665F8] hover:underline">
            Clear filters
          </button>
        )}
      </Panel>
    );
  }

  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.05)]">
      <div className="overflow-x-auto pb-2">
        <table className="w-full min-w-[1100px] border-separate border-spacing-0">
          <thead>
            <tr>
              {HEADERS.map((header) => (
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
          <tbody>
            {items.map((item) => {
              const href = `/approvals/${item.taskId}/${item.deliverableId}`;
              const open = () => router.push(href);
              const status = statusPresentation(item);
              const decision = decisionWords(item.approvalStatus);
              const closed = item.task.projectState !== "ongoing" ? item.task.projectState : null;
              return (
                <tr
                  key={item.id}
                  {...openableRowProps(open)}
                  aria-label={`${rowActionLabel(item)}: ${item.name}`}
                  className={tableRowClasses}
                >
                  <td className={CELL}>
                    <div className="flex items-center gap-3">
                      <Preview item={item} />
                      <div className="min-w-0 max-w-[200px]">
                        <p className="break-words text-sm font-medium text-[#111827]">{item.name}</p>
                        <p className="text-[11px] text-[#6B7280]">Version {item.latestVersionNumber}</p>
                      </div>
                    </div>
                  </td>
                  <td className={`${CELL} text-xs text-[#374151]`}>
                    {item.task.project?.name ?? "—"}
                    {closed && <span className="block text-[10px] capitalize text-[#6B7280]">{closed}</span>}
                  </td>
                  <td className={`${CELL} max-w-[180px] text-xs text-[#374151]`}>
                    <span className="break-words">{item.task.title}</span>
                    {item.task.taskType === "SUBTASK" && (
                      <span className="block text-[10px] text-[#6B7280]">Subtask</span>
                    )}
                  </td>
                  <td className={`${CELL} text-xs text-[#374151]`}>{item.submitter?.name ?? "—"}</td>
                  <td className={`${CELL} text-xs text-[#374151]`}>
                    {decision && item.decider ? (
                      <>
                        <span className="block text-[10px] text-[#6B7280]">{decision.by}</span>
                        {item.decider.name}
                      </>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className={`${CELL} whitespace-nowrap text-xs text-[#374151]`}>{formatDay(item.submittedAt)}</td>
                  <td className={`${CELL} whitespace-nowrap text-xs text-[#374151]`}>
                    {formatDay(item.task.deadline)}
                  </td>
                  <td className={CELL}>
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium capitalize ${PRIORITY[item.task.priority] ?? PRIORITY.LOW}`}
                    >
                      {item.task.priority.toLowerCase()}
                    </span>
                  </td>
                  <td className={CELL}>
                    <span
                      className="inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium"
                      style={{ backgroundColor: `${status.color}1A`, color: status.color }}
                    >
                      {status.label}
                    </span>
                  </td>
                  <td className={CELL}>
                    <button
                      type="button"
                      onClick={open}
                      className={`inline-flex h-7 items-center whitespace-nowrap rounded-md px-3 text-[11px] font-medium transition-colors ${
                        item.canDecide
                          ? "bg-[#030526] text-white hover:bg-[#0a0f3a]"
                          : "border border-[#D8DCE8] bg-white text-[#374151] hover:bg-gray-50"
                      }`}
                    >
                      {rowActionLabel(item)}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EEF0FA] px-4 py-2">
        <p className="text-xs text-[#6B7280]">{showingRange(page, pageSize, total)}</p>
        <ProjectsPagination page={page} totalPages={totalPages} onPageChange={onPageChange} />
      </div>
    </div>
  );
}
