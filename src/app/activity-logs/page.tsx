"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import TableCard from "@/components/dashboard/TableCard";
import PageHeader from "@/components/navigation/PageHeader";
import { describeActivity } from "@/lib/activity-labels";
import {
  type ActivityKind,
  type ActivityLog,
  getActivityLogs,
} from "@/services/activity-log.service";

const KINDS: { value: ActivityKind; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "TASKS", label: "Tasks" },
  { value: "PROJECTS", label: "Projects & teams" },
  { value: "SIGN_INS", label: "Sign-ins" },
];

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
  const [kind, setKind] = useState<ActivityKind>("ALL");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    // A short pause so typing in the search box doesn't send a request per letter.
    const timer = setTimeout(() => {
      getActivityLogs(page, search, { kind })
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
  }, [page, search, kind]);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Activity Logs"
        subtitle="Sign-ins, project changes and task activity you can see."
      />
      {error && (
        <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] font-medium text-[#DC2626]">
          {error}
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {KINDS.map((k) => (
          <button
            key={k.value}
            type="button"
            onClick={() => {
              setKind(k.value);
              setPage(1);
            }}
            className={`h-8 rounded-lg px-3 text-[12px] font-medium ${
              kind === k.value
                ? "bg-[#030526] text-white"
                : "border border-[#D9DBEA] bg-white text-[#374151] hover:bg-gray-50"
            }`}
          >
            {k.label}
          </button>
        ))}
      </div>
      <TableCard
        title="Recent activity"
        search={search}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        searchPlaceholder="Search by task, project or milestone..."
        columns={["When", "Who", "What", "Task", "Project"]}
        emptyText={loading ? "Loading..." : "No activity yet."}
        total={total}
        page={page}
        perPage={20}
        onPageChange={setPage}
      >
        {logs.map((log) => (
          <tr
            key={`${log.source}-${log.id}`}
            className="h-[44px] border-b border-[#D9DBEA]/50 last:border-0"
          >
            <td className="whitespace-nowrap px-4 py-0 text-[11px] text-[#5F6799]">
              {formatWhen(log.createdAt)}
            </td>
            <td className="px-3 py-0 text-[11px] font-medium text-[#080D69]">
              {log.user?.name ?? "Unknown"}
            </td>
            <td className="px-3 py-0 text-[11px] text-[#5F6799]">
              {describeActivity(log)}
            </td>
            <td className="px-3 py-0 text-[11px]">
              {log.task ? (
                <Link
                  href={`/tasks/${log.task.id}`}
                  className="font-medium text-[#5665F8] hover:underline"
                >
                  {log.task.title}
                </Link>
              ) : (
                <span className="text-[#9CA3AF]">-</span>
              )}
            </td>
            <td className="px-3 py-0 text-[11px] text-[#5F6799]">
              {log.project ? (
                <Link
                  href={`/projects/${log.project.id}`}
                  className="hover:text-[#5665F8] hover:underline"
                >
                  {log.project.name}
                </Link>
              ) : (
                "-"
              )}
            </td>
          </tr>
        ))}
      </TableCard>
    </div>
  );
}
