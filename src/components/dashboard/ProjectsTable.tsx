"use client";

import { Eye, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import CreateProjectModal from "@/components/projects/create/CreateProjectModal";
import Badge from "@/components/ui/Badge";
import Progress from "@/components/ui/Progress";
import TableCard, { paginate } from "./TableCard";
import type {
  DashboardProject,
  DashboardProjectStatus,
} from "@/types/dashboard";
import { canCreateProject, type ProjectViewer } from "@/lib/project-access";
import { notifyProjectCreated } from "@/hooks/use-project-created";
import { decodeAccessToken } from "@/lib/utils";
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
  { label: "All", value: "ALL" },
  { label: "Active", value: "ACTIVE" },
  { label: "On Hold", value: "ON_HOLD" },
  { label: "Delayed", value: "DELAYED" },
  { label: "Completed", value: "COMPLETED" },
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
  // Read after mount: the token is in localStorage, which the server render cannot see. The server checks the create.
  const [viewer, setViewer] = useState<ProjectViewer | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  useEffect(() => {
    setViewer(decodeAccessToken());
  }, []);
  const mayCreate = canCreateProject(viewer);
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

  const { page: safePage, rows: paginated } = paginate(filtered, page, perPage);

  return (
    <>
    <TableCard
      title="Active Projects"
      filters={filters}
      activeFilter={activeFilter}
      onFilterChange={(value) => {
        setActiveFilter(value);
        setPage(1);
      }}
      search={search}
      onSearchChange={(value) => {
        setSearch(value);
        setPage(1);
      }}
      searchPlaceholder="Search projects..."
      toolbar={
        mayCreate ? (
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex h-[32px] shrink-0 items-center gap-1.5 rounded-md bg-[#030526] px-3 text-[11px] font-medium text-white hover:bg-[#0a0f3a] focus-visible:outline-2 focus-visible:outline-[#5665F8]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Project
          </button>
        ) : undefined
      }
      columns={["Project Name", "Manager", "Team", "Status", "Progress", "Deadline", "Priority", "Files", "Actions"]}
      emptyText="No projects found."
      total={filtered.length}
      page={safePage}
      perPage={perPage}
      onPageChange={setPage}
    >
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
    </TableCard>
      {mayCreate && (
        <CreateProjectModal
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          // The same event the Projects page sends: the dashboard reloads its project list and KPIs.
          onCreated={notifyProjectCreated}
        />
      )}
    </>
  );
}
