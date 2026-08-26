"use client";

import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Search,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import Progress from "@/components/ui/Progress";
import type {
  DashboardProject,
  DashboardProjectStatus,
} from "@/types/dashboard";
import { isDateOverdue, getEffectiveDeadline } from "@/lib/project-status";

type BadgeVariant = "success" | "warning" | "danger" | "info";

const statusBadge: Record<DashboardProjectStatus, BadgeVariant> = {
  ACTIVE: "success",
  ON_HOLD: "info",
  DELAYED: "danger",
  COMPLETED: "success",
};

const statusLabel: Record<DashboardProjectStatus, string> = {
  ACTIVE: "On Track",
  ON_HOLD: "On Hold",
  DELAYED: "Delayed",
  COMPLETED: "Completed",
};

const filters = [
  { label: "All", status: "ALL" },
  { label: "Active", status: "ACTIVE" },
  { label: "On Hold", status: "ON_HOLD" },
  { label: "Delayed", status: "DELAYED" },
  { label: "Completed", status: "COMPLETED" },
] as const;

const priorityBadge: Record<string, "high" | "medium" | "low"> = {
  HIGH: "high",
  URGENT: "high",
  MEDIUM: "medium",
  LOW: "low",
};

const priorityLabel: Record<string, string> = {
  HIGH: "High",
  URGENT: "Urgent",
  MEDIUM: "Medium",
  LOW: "Low",
};

/**
 * Resolves the display status for a dashboard project.
 *
 * Backend status is the source of truth for explicitly meaningful states
 * (COMPLETED, ON_HOLD, DELAYED). For any other status (e.g. ACTIVE), if the
 * project's deadline/endDate has passed, it is upgraded to DELAYED so the UI
 * doesn't show an overdue project as "On Track".
 */
function resolveDashboardStatus(project: DashboardProject): DashboardProjectStatus {
  if (project.status === "COMPLETED" || project.status === "ON_HOLD" || project.status === "DELAYED") {
    return project.status;
  }
  const effectiveDeadline = getEffectiveDeadline(project.deadline, project.endDate);
  if (effectiveDeadline && isDateOverdue(effectiveDeadline)) {
    return "DELAYED";
  }
  return project.status;
}

export default function ProjectsTable({
  projects,
}: {
  projects: DashboardProject[];
}) {
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 5;

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      const resolvedStatus = resolveDashboardStatus(p);
      const matchFilter =
        activeFilter === "ALL" || resolvedStatus === activeFilter;
      const matchSearch = p.name
        .toLowerCase()
        .includes(search.toLowerCase());
      return matchFilter && matchSearch;
    });
  }, [projects, activeFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * perPage, safePage * perPage);

  return (
    <Card className="p-0" style={{ minHeight: "520px" }}>
      <div className="flex items-center justify-between border-b border-[#D9DBEA] px-4 py-3">
        <h3 className="text-[13px] font-semibold text-[#080D69]">
          Active Projects
        </h3>
        <div className="flex items-center gap-1.5">
          {filters.map((f) => (
            <button
              type="button"
              key={f.status}
              onClick={() => {
                setActiveFilter(f.status);
                setPage(1);
              }}
              className={`rounded-md px-2.5 py-1 text-[10px] font-medium transition-colors ${
                activeFilter === f.status
                  ? "bg-[#030526] text-white"
                  : "text-[#5F6799] hover:bg-gray-100"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="border-b border-[#D9DBEA] px-4 py-2.5">
        <div className="relative max-w-[200px]">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5F6799]" />
          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-md border border-[#D9DBEA] py-1.5 pl-8 pr-2.5 text-[11px] text-[#5F6799] outline-none placeholder:text-[#5F6799]/50 focus:border-[#080D69]"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-[#F5F7FF] text-left text-[10px] font-semibold text-[#5F6799]">
              <th className="px-4 py-2.5">Project Name</th>
              <th className="px-3 py-2.5">Manager</th>
              <th className="px-3 py-2.5">Team</th>
              <th className="px-3 py-2.5">Status</th>
              <th className="px-3 py-2.5">Progress</th>
              <th className="px-3 py-2.5">Deadline</th>
              <th className="px-3 py-2.5">Priority</th>
              <th className="px-3 py-2.5">Files</th>
              <th className="px-3 py-2.5">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 && (
              <tr className="border-b border-[#D9DBEA]/50 h-[44px]">
                <td
                  colSpan={9}
                  className="px-4 py-6 text-center text-[11px] text-[#5F6799]"
                >
                  No projects found.
                </td>
              </tr>
            )}
            {paginated.map((project) => (
              <tr
                key={project.id}
                className="border-b border-[#D9DBEA]/50 last:border-0 h-[44px]"
              >
                <td className="px-4 py-0 text-[11px] font-medium text-[#080D69]">
                  {project.name}
                </td>
                <td className="px-3 py-0 text-[11px] text-[#5F6799]">
                  {project.manager?.name || "—"}
                </td>
                <td className="px-3 py-0 text-[11px] text-[#5F6799]">
                  {project.department?.name || "—"}
                </td>
                <td className="px-3 py-0">
                  <Badge variant={statusBadge[resolveDashboardStatus(project)]}>
                    {statusLabel[resolveDashboardStatus(project)]}
                  </Badge>
                </td>
                <td className="px-3 py-0">
                  <div className="flex items-center gap-2">
                    <Progress value={project.progress} className="w-14" />
                    <span className="text-[10px] text-[#5F6799]">
                      {project.progress}%
                    </span>
                  </div>
                </td>
                <td className="px-3 py-0 text-[11px] text-[#5F6799]">
                  {project.deadline || "TBD"}
                </td>
                <td className="px-3 py-0">
                  <Badge variant={priorityBadge[project.priority] || "medium"}>
                    {priorityLabel[project.priority] || project.priority}
                  </Badge>
                </td>
                <td className="px-3 py-0 text-[11px] text-[#5F6799]">
                  {project.files}
                </td>
                <td className="px-3 py-0">
                  <button
                    type="button"
                    onClick={() => router.push("/projects")}
                    className="flex h-7 w-7 items-center justify-center rounded-md text-[#5F6799] hover:bg-gray-100 transition-colors"
                    aria-label={`View ${project.name}`}
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between border-t border-[#D9DBEA] px-4 py-2.5">
        <p className="text-[10px] text-[#5F6799]">
          Showing {(safePage - 1) * perPage + 1} to{" "}
          {Math.min(safePage * perPage, filtered.length)} of {filtered.length}
        </p>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setPage(Math.max(1, safePage - 1))}
            disabled={safePage <= 1}
            className="flex h-7 w-7 items-center justify-center rounded-md text-[#5F6799] hover:bg-gray-100 disabled:opacity-40 transition-colors"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              type="button"
              key={p}
              onClick={() => setPage(p)}
              className={`flex h-7 w-7 items-center justify-center rounded-md text-[10px] font-medium transition-colors ${
                p === safePage
                  ? "bg-[#030526] text-white"
                  : "text-[#5F6799] hover:bg-gray-100"
              }`}
            >
              {p}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPage(Math.min(totalPages, safePage + 1))}
            disabled={safePage >= totalPages}
            className="flex h-7 w-7 items-center justify-center rounded-md text-[#5F6799] hover:bg-gray-100 disabled:opacity-40 transition-colors"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </Card>
  );
}