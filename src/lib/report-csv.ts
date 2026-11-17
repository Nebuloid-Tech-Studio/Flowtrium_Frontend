import type { TaskReport } from "@/services/report.service";

/**
 * The Reports page as a CSV file: one block per section, separated by a blank line.
 * It holds exactly what the person sees on the page, nothing more.
 */

type Cell = string | number | null | undefined;

/** Quotes a value, and stops spreadsheet apps from running text that starts like a formula. */
function cell(value: Cell): string {
  let text = value === null || value === undefined ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function section(title: string, header: string[], rows: Cell[][]): string {
  const lines = [cell(title), header.map(cell).join(",")];
  for (const row of rows) lines.push(row.map(cell).join(","));
  if (rows.length === 0) lines.push(cell("Nothing to show"));
  return lines.join("\r\n");
}

/** "2026-11-17 12:02" in the person's own time zone. */
function localStamp(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function day(value: string | null): string {
  return value ? value.slice(0, 10) : "";
}

export function buildReportCsv(report: TaskReport, generatedAt = new Date()): string {
  const { totals } = report;
  const blocks = [
    section("Flowtrium report", ["Generated", "Total tasks", "Completed", "Completion rate %", "Open", "Overdue", "Waiting for approval"], [
      [
        localStamp(generatedAt),
        totals.tasks,
        totals.completed,
        totals.completionRate,
        totals.open,
        totals.overdue,
        report.pendingApprovalCount,
      ],
    ]),
    section("Tasks by status", ["Status", "Tasks"], report.byStatus.map((s) => [s.label, s.count])),
    section("Tasks by priority", ["Priority", "Tasks"], report.byPriority.map((p) => [p.label, p.count])),
    section(
      "Project progress",
      ["Project", "Tasks", "Completed", "Progress %"],
      report.byProject.map((p) => [p.name, p.total, p.completed, p.total ? Math.round((p.completed / p.total) * 100) : 0]),
    ),
    section(
      "Delayed projects",
      ["Project", "Status", "Deadline", "Progress %", "Manager"],
      report.delayedProjects.map((p) => [p.name, p.status, day(p.deadline), p.progress, p.manager]),
    ),
    section(
      "Workload by person",
      ["Person", "Tasks", "Completed", "Overdue"],
      report.byPerson.map((p) => [p.name, p.total, p.completed, p.overdue]),
    ),
    section(
      "Team productivity (last 30 days)",
      ["Person", "Completed", "On time", "On-time rate %", "Open now"],
      report.productivity.map((p) => [p.name, p.completed30d, p.onTime30d, p.onTimeRate, p.open]),
    ),
    section(
      "Delayed tasks",
      ["Task", "Project", "Assignee", "Deadline"],
      report.overdue.map((t) => [t.title, t.project, t.assignee, day(t.deadline)]),
    ),
    section(
      "Pending approvals",
      ["Task", "Project", "Assignee", "Deadline"],
      report.pendingApprovals.map((t) => [t.title, t.project, t.assignee, day(t.deadline)]),
    ),
  ];
  return blocks.join("\r\n\r\n") + "\r\n";
}

/** Saves the report as flowtrium-report-YYYY-MM-DD.csv. The leading BOM makes Excel read accents correctly. */
export function downloadReportCsv(report: TaskReport): void {
  const now = new Date();
  const blob = new Blob(["﻿", buildReportCsv(report, now)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `flowtrium-report-${localStamp(now).slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
