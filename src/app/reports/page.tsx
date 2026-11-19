"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import PageHeader from "@/components/navigation/PageHeader";
import { getTaskReport, type TaskReport } from "@/services/report.service";
import Button from "@/components/ui/Button";
import { downloadReportCsv } from "@/lib/report-csv";
import { useCurrentUser } from "@/hooks/use-current-user";

const PRIORITY_COLORS: Record<string, string> = {
  URGENT: "#EF4444",
  HIGH: "#F59E0B",
  MEDIUM: "#5665F8",
  LOW: "#9CA3AF",
};

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: string;
}) {
  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
      <p className="text-[12px] text-[#6B7280]">{label}</p>
      <p
        className="mt-1 text-[26px] font-semibold"
        style={{ color: tone ?? "#111827" }}
      >
        {value}
      </p>
    </div>
  );
}

function Panel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
      <h3 className="mb-4 text-[14px] font-semibold text-[#111827]">{title}</h3>
      {children}
    </div>
  );
}

function Bar({
  label,
  count,
  max,
  color,
  note,
}: {
  label: string;
  count: number;
  max: number;
  color: string;
  note?: string;
}) {
  // A sliver keeps small counts visible; nothing at all is drawn for zero.
  const width =
    max > 0 && count > 0 ? Math.max(2, Math.round((count / max) * 100)) : 0;
  return (
    <div className="mb-3 last:mb-0">
      <div className="mb-1 flex items-center justify-between gap-3 text-[12px]">
        <span className="truncate text-[#374151]">{label}</span>
        <span className="shrink-0 font-medium text-[#111827]">
          {note ?? count}
        </span>
      </div>
      <div className="h-2 rounded-full bg-[#F3F4F6]">
        <div
          className="h-2 rounded-full"
          style={{ width: `${width}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

/** "2026-10-28" as "Oct 28, 2026", the way dates read elsewhere in the app. */
function fmtDay(value: string): string {
  const d = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(d.getTime())
    ? value
    : d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

const EMPTY = (
  <p className="text-[12px] text-[#9CA3AF]">Nothing to show yet.</p>
);

export default function ReportsPage() {
  const { roleLabel } = useCurrentUser();
  const isOwner = roleLabel.toUpperCase() === "OWNER";
  const [report, setReport] = useState<TaskReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getTaskReport()
      .then(setReport)
      .catch((err) =>
        setError(
          (err as { message?: string })?.message ||
            "Failed to load the report.",
        ),
      );
  }, []);

  if (error) {
    return (
      <div className="space-y-5">
        <PageHeader title="Reports" />
        <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] font-medium text-[#DC2626]">
          {error}
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="space-y-5">
        <PageHeader title="Reports" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {["a", "b", "c", "d"].map((k) => (
            <div
              key={k}
              className="h-[92px] animate-pulse rounded-xl bg-gray-100"
            />
          ))}
        </div>
      </div>
    );
  }

  const { totals } = report;
  const maxStatus = Math.max(0, ...report.byStatus.map((s) => s.count));
  const maxPriority = Math.max(0, ...report.byPriority.map((p) => p.count));
  const maxPerson = Math.max(0, ...report.byPerson.map((p) => p.total));

  return (
    <div className="space-y-5">
      <PageHeader
        title="Reports"
        subtitle="Where work stands across the tasks you can see."
        actions={
          <Button variant="outline" onClick={() => downloadReportCsv(report)}>
            Export CSV
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Total tasks" value={String(totals.tasks)} />
        <Stat
          label="Completed"
          value={`${totals.completed} (${totals.completionRate}%)`}
          tone="#16A34A"
        />
        <Stat label="Open" value={String(totals.open)} tone="#5665F8" />
        <Stat
          label="Overdue"
          value={String(totals.overdue)}
          tone={totals.overdue ? "#EF4444" : undefined}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel title="Tasks by status">
          {report.byStatus.length === 0
            ? EMPTY
            : report.byStatus.map((s) => (
                <Bar
                  key={s.label}
                  label={s.label}
                  count={s.count}
                  max={maxStatus}
                  color={s.color || "#5665F8"}
                />
              ))}
        </Panel>
        <Panel title="Tasks by priority">
          {report.byPriority.length === 0
            ? EMPTY
            : report.byPriority.map((p) => (
                <Bar
                  key={p.label}
                  label={p.label.charAt(0) + p.label.slice(1).toLowerCase()}
                  count={p.count}
                  max={maxPriority}
                  color={PRIORITY_COLORS[p.label] ?? "#5665F8"}
                />
              ))}
        </Panel>
        <Panel title="Progress by project">
          {report.byProject.length === 0
            ? EMPTY
            : report.byProject.map((p) => (
                <Bar
                  key={p.id}
                  label={p.name}
                  count={p.completed}
                  max={p.total}
                  color="#16A34A"
                  note={`${p.completed} of ${p.total} done`}
                />
              ))}
        </Panel>
        <Panel title="Workload by person">
          {report.byPerson.length === 0
            ? EMPTY
            : report.byPerson.map((p) => (
                <Bar
                  key={p.name}
                  label={p.name}
                  count={p.total}
                  max={maxPerson}
                  color="#5665F8"
                  note={`${p.total} tasks · ${p.completed} done${p.overdue ? ` · ${p.overdue} overdue` : ""}`}
                />
              ))}
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel title={`Pending approvals (${report.pendingApprovalCount})`}>
          {report.pendingApprovals.length === 0 ? (
            <p className="text-[12px] text-[#9CA3AF]">
              Nothing is waiting for a decision.
            </p>
          ) : (
            <ul className="divide-y divide-[#F3F4F6] text-[12px]">
              {report.pendingApprovals.map((t) => (
                <li
                  key={t.id}
                  className="flex items-center justify-between gap-3 py-2.5"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/tasks/${t.id}`}
                      className="font-medium text-[#5665F8] hover:underline"
                    >
                      {t.title}
                    </Link>
                    <p className="text-[#6B7280]">
                      {t.project} · {t.assignee}
                    </p>
                  </div>
                  <span className="shrink-0 text-[#374151]">
                    {t.deadline ? fmtDay(t.deadline) : "No deadline"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="Delayed projects">
          {report.delayedProjects.length === 0 ? (
            <p className="text-[12px] text-[#9CA3AF]">
              No project is behind schedule.
            </p>
          ) : (
            <ul className="divide-y divide-[#F3F4F6] text-[12px]">
              {report.delayedProjects.map((p) => (
                <li
                  key={p.id}
                  className="flex items-center justify-between gap-3 py-2.5"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/projects/${p.id}`}
                      className="font-medium text-[#5665F8] hover:underline"
                    >
                      {p.name}
                    </Link>
                    <p className="text-[#6B7280]">
                      {p.manager ?? "No manager"} · {p.progress}% done
                      {p.status === "DELAYED" ? " · marked Delayed" : ""}
                    </p>
                  </div>
                  <span className="shrink-0 font-medium text-[#EF4444]">
                    {p.deadline ? fmtDay(p.deadline) : "-"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel title="Productivity (last 30 days)">
        {report.productivity.length === 0 ? (
          EMPTY
        ) : (
          <table className="w-full text-left text-[12px]">
            <thead>
              <tr className="border-b border-[#E5E7EB] text-[#6B7280]">
                <th className="py-2 font-medium">Person</th>
                <th className="py-2 font-medium">Completed</th>
                <th className="py-2 font-medium">On time</th>
                <th className="py-2 font-medium">Still open</th>
              </tr>
            </thead>
            <tbody>
              {report.productivity.map((p) => (
                <tr
                  key={p.name}
                  className="border-b border-[#F3F4F6] last:border-0"
                >
                  <td className="py-2.5 font-medium text-[#111827]">
                    {p.name}
                  </td>
                  <td className="py-2.5 text-[#374151]">{p.completed30d}</td>
                  <td className="py-2.5 text-[#374151]">
                    {p.onTimeRate === null
                      ? "-"
                      : `${p.onTimeRate}% (${p.onTime30d} of ${p.completed30d})`}
                  </td>
                  <td className="py-2.5 text-[#374151]">{p.open}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Panel>

      <Panel title="Overdue tasks">
        {report.overdue.length === 0 ? (
          <p className="text-[12px] text-[#9CA3AF]">Nothing is overdue.</p>
        ) : (
          <table className="w-full text-left text-[12px]">
            <thead>
              <tr className="border-b border-[#E5E7EB] text-[#6B7280]">
                <th className="py-2 font-medium">Task</th>
                <th className="py-2 font-medium">Project</th>
                <th className="py-2 font-medium">Assigned to</th>
                <th className="py-2 font-medium">Due</th>
              </tr>
            </thead>
            <tbody>
              {report.overdue.map((t) => (
                <tr
                  key={t.id}
                  className="border-b border-[#F3F4F6] last:border-0"
                >
                  <td className="py-2.5">
                    <Link
                      href={`/tasks/${t.id}`}
                      className="font-medium text-[#5665F8] hover:underline"
                    >
                      {t.title}
                    </Link>
                  </td>
                  <td className="py-2.5 text-[#374151]">{t.project}</td>
                  <td className="py-2.5 text-[#374151]">{t.assignee}</td>
                  <td className="py-2.5 font-medium text-[#EF4444]">
                    {fmtDay(t.deadline)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Panel>
    </div>
  );
}
