"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import TableCard from "@/components/dashboard/TableCard";
import PageHeader from "@/components/navigation/PageHeader";
import {
  type ActivityLog,
  getActivityLogs,
} from "@/services/activity-log.service";

const ACTION_LABELS: Record<string, string> = {
  CREATED: "Created the task",
  UPDATED: "Updated the task",
  STATUS_CHANGED: "Changed the status",
  ASSIGNED: "Assigned the task",
  COMMENT_ADDED: "Added a comment",
  ATTACHMENT_UPLOADED: "Uploaded a file",
  SUBTASK_CREATED: "Created a subtask",
  SUBTASK_COMPLETED: "Completed a subtask",
  OWNER_CHANGED: "Changed the owner",
  PRIORITY_CHANGED: "Changed the priority",
  COMPLETED: "Completed the task",
  DELIVERABLE_UPLOADED: "Uploaded a design",
  DELIVERABLE_SUBMITTED: "Submitted a design",
  DELIVERABLE_APPROVED: "Approved a design",
  DELIVERABLE_REJECTED: "Rejected a design",
  DELIVERABLE_CHANGES_REQUESTED: "Requested design changes",
  DELIVERABLE_ANNOTATION_CREATED: "Commented on a design",
};

// Status changes carry more detail than the bare action name.
function describe(log: ActivityLog): string {
  const d = log.details ?? {};
  if (d.transition === "SUBMITTED_FOR_REVIEW") return "Submitted for review";
  if (d.transition === "APPROVED") return "Approved the task";
  if (d.transition === "REJECTED") {
    return d.reopened ? "Reopened the task" : "Rejected the task";
  }
  if (log.action === "STATUS_CHANGED" && typeof d.toName === "string") {
    return `Changed the status to ${d.toName}`;
  }
  return ACTION_LABELS[log.action] ?? log.action;
}

function formatWhen(iso: string): string {
  return new Date(iso).toLocaleString([], {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ActivityLogsPage() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    // A short pause so typing in the search box doesn't send a request per letter.
    const timer = setTimeout(() => {
      getActivityLogs(page, search)
        .then((data) => {
          if (cancelled) return;
          setLogs(data.logs);
          setTotal(data.pagination.total);
          setError(null);
        })
        .catch((err) => {
          if (cancelled) return;
          setError(
            (err as { message?: string })?.message ||
              "Failed to load activity.",
          );
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [page, search]);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Activity Logs"
        subtitle="Everything that has happened on the tasks you can see."
      />
      {error && (
        <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] font-medium text-[#DC2626]">
          {error}
        </div>
      )}
      <TableCard
        title="Recent activity"
        search={search}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        searchPlaceholder="Search by task name..."
        columns={["When", "Who", "What", "Task", "Project"]}
        emptyText={loading ? "Loading..." : "No activity yet."}
        total={total}
        page={page}
        perPage={20}
        onPageChange={setPage}
      >
        {logs.map((log) => (
          <tr
            key={log.id}
            className="h-[44px] border-b border-[#D9DBEA]/50 last:border-0"
          >
            <td className="whitespace-nowrap px-4 py-0 text-[11px] text-[#5F6799]">
              {formatWhen(log.createdAt)}
            </td>
            <td className="px-3 py-0 text-[11px] font-medium text-[#080D69]">
              {log.user?.name ?? "Unknown"}
            </td>
            <td className="px-3 py-0 text-[11px] text-[#5F6799]">
              {describe(log)}
            </td>
            <td className="px-3 py-0 text-[11px]">
              <Link
                href={`/tasks/${log.task.id}`}
                className="font-medium text-[#5665F8] hover:underline"
              >
                {log.task.title}
              </Link>
            </td>
            <td className="px-3 py-0 text-[11px] text-[#5F6799]">
              {log.project?.name ?? "-"}
            </td>
          </tr>
        ))}
      </TableCard>
    </div>
  );
}
