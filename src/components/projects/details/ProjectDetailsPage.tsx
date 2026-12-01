"use client";

import { tabFromSearch } from "@/lib/approval-indicators";
import { useEffect, useState } from "react";
import PageHeader from "@/components/navigation/PageHeader";
import CreateProjectModal from "@/components/projects/create/CreateProjectModal";
import ProjectLifecycleDialog from "@/components/projects/ProjectLifecycleDialog";
import { canMarkComplete, canReopen, shownProjectStatus, type LifecycleAction } from "@/lib/project-lifecycle";
import { canEditProject } from "@/lib/project-access";
import { useProjectById } from "@/hooks/use-project-by-id";
import {
  useProjectActivity,
  useProjectFiles,
  useProjectMembers,
  useProjectTasks,
} from "@/hooks/use-project-details";
import { useCoManagers } from "@/hooks/use-project-co-managers";
import { useApprovalObligations } from "@/hooks/use-approval-obligations";
import { useProjectMilestones } from "@/hooks/use-project-milestones";
import { useSetProjectStatus } from "@/hooks/use-set-project-status";
import { CoManagersCard } from "./CoManagersCard";
import AddTaskFromProject from "./AddTaskFromProject";
import { decodeAccessToken } from "@/lib/utils";
import type { ProjectStatus } from "@/types/project";
import {
  ActivityTab,
  ApprovalsTab,
  FilesTab,
  OverviewTab,
  type TabKey,
  TasksTab,
  TeamTab,
  TimelineTab,
} from "./tabs";

const STATUS_OPTIONS: { value: ProjectStatus; label: string }[] = [
  { value: "DRAFT", label: "Draft" },
  { value: "ACTIVE", label: "Active" },
  { value: "ON_HOLD", label: "On hold" },
  { value: "DELAYED", label: "Delayed" },
  { value: "COMPLETED", label: "Completed" },
  { value: "ARCHIVED", label: "Archived" },
];

const TABS: { key: TabKey; label: string }[] = [
  { key: "overview", label: "Overview" },
  { key: "tasks", label: "Tasks" },
  { key: "files", label: "Files" },
  { key: "timeline", label: "Timeline" },
  { key: "activity", label: "Activity" },
  { key: "team", label: "Team" },
  { key: "approvals", label: "Approvals" },
];

export default function ProjectDetailsPage({
  projectId,
}: {
  projectId: string;
}) {
  const [tab, setTab] = useState<TabKey>("overview");
  const { data: project, isLoading, error } = useProjectById(projectId);
  const tasks = useProjectTasks(projectId);
  const members = useProjectMembers(projectId);
  const activity = useProjectActivity(projectId);
  const files = useProjectFiles(projectId);
  const milestones = useProjectMilestones(projectId);
  const setStatus = useSetProjectStatus(projectId);
  const coManagers = useCoManagers(projectId);
  // Task reviews and design approvals this viewer must decide in this project: the same count the sidebar uses.
  const obligations = useApprovalObligations().data;
  const waitingHere = obligations?.byProject[projectId] ?? 0;
  const [editOpen, setEditOpen] = useState(false);
  const [lifecycleAction, setLifecycleAction] = useState<LifecycleAction | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [viewer, setViewer] = useState<{
    userId?: number;
    role?: string;
  } | null>(null);

  // Read after mount: the token is in localStorage, which the server render can't see.
  useEffect(() => {
    setViewer(decodeAccessToken());
  }, []);

  // A project's approval queue can be opened directly (from the Projects page), so the address may name the tab.
  useEffect(() => {
    const named = tabFromSearch(window.location.search, TABS.map((t) => t.key));
    if (named) setTab(named as TabKey);
  }, []);

  // Owners manage any project's team; a manager manages the team of the projects they run.
  const canManageTeam =
    !!viewer &&
    (viewer.role === "OWNER" ||
      (!!project && viewer.userId === project.managerId));
  // A co-manager may add people to the team when the project manager granted "add employees".
  const canAddTeam =
    canManageTeam ||
    !!coManagers.data?.find((c) => c.userId === viewer?.userId)?.permissions
      .canAddEmployees;

  if (isLoading)
    return <div className="h-40 animate-pulse rounded-xl bg-gray-100" />;

  if (error || !project) {
    return (
      <p className="text-[13px] font-medium text-[#DC2626]">
        This project couldn&apos;t be loaded. It may have been deleted, or you
        may not have access to it.
      </p>
    );
  }

  const taskList = tasks.data?.tasks ?? [];
  // Changing the project itself (status, completion, details, archive) is for the Owner and the manager who runs it.
  const mayEdit = canEditProject(viewer, project.managerId);

  const status = shownProjectStatus(project.status, project.lifecycle);
  const due = (project.deadline ?? project.endDate)?.slice(0, 10) ?? null;
  const pastDue =
    !!due &&
    !["COMPLETED", "ARCHIVED"].includes(status) &&
    due < new Date().toLocaleDateString("en-CA");

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[
          { label: "Projects", href: "/projects" },
          { label: project.name },
        ]}
        title={project.name}
        subtitle={project.projectCode}
      />

      <div className="flex flex-wrap items-center gap-2">
        <select
          value={status}
          // A completed project is changed only through Reopen, which asks first.
          disabled={setStatus.isPending || !mayEdit || canReopen(status)}
          aria-label="Project status"
          onChange={(e) => {
            setActionError(null);
            setStatus.mutate(e.target.value as ProjectStatus, {
              onError: (err) =>
                setActionError(
                  (err as { message?: string })?.message ||
                    "Couldn't change the status.",
                ),
            });
          }}
          className="h-9 rounded-lg border border-[#D9DBEA] bg-white px-3 text-[13px] outline-none focus:border-[#5665F8] disabled:opacity-50"
        >
          {STATUS_OPTIONS.filter((o) => o.value !== "COMPLETED" || status === "COMPLETED").map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        {mayEdit && canMarkComplete(status) && (
          <button
            type="button"
            disabled={setStatus.isPending}
            onClick={() => setLifecycleAction("complete")}
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#030526] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#0a0f3a] disabled:opacity-50"
          >
            Mark complete
          </button>
        )}
        {mayEdit && canReopen(status) && (
          <button
            type="button"
            disabled={setStatus.isPending}
            onClick={() => setLifecycleAction("reopen")}
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#030526] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#0a0f3a] disabled:opacity-50"
          >
            Reopen project
          </button>
        )}
        {pastDue && (
          <span
            title="The deadline has passed. The project list shows it as Delayed."
            className="rounded-full bg-[#FEF2F2] px-2.5 py-1 text-[12px] font-medium text-[#DC2626]"
          >
            Past deadline
          </span>
        )}

        {mayEdit && (
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="inline-flex h-9 items-center rounded-lg border border-[#D8DCE8] bg-white px-4 text-[13px] font-medium text-[#374151] hover:bg-gray-50"
          >
            Edit project
          </button>
        )}

        {!mayEdit ? null : status === "ARCHIVED" ? (
          <button
            type="button"
            disabled={setStatus.isPending}
            onClick={() => setStatus.mutate("ACTIVE")}
            className="inline-flex h-9 items-center rounded-lg border border-[#D8DCE8] bg-white px-4 text-[13px] font-medium text-[#374151] hover:bg-gray-50 disabled:opacity-50"
          >
            Restore project
          </button>
        ) : (
          <button
            type="button"
            disabled={setStatus.isPending}
            onClick={() => {
              if (
                window.confirm(
                  "Archive this project? It will be hidden from the project list until it is restored.",
                )
              ) {
                setStatus.mutate("ARCHIVED");
              }
            }}
            className="inline-flex h-9 items-center rounded-lg border border-[#FECACA] bg-white px-4 text-[13px] font-medium text-[#DC2626] hover:bg-[#FEF2F2] disabled:opacity-50"
          >
            Archive project
          </button>
        )}
      </div>
      {actionError && (
        <p className="text-[13px] font-medium text-[#DC2626]">{actionError}</p>
      )}
      {lifecycleAction && (
        <ProjectLifecycleDialog
          action={lifecycleAction}
          projectId={projectId}
          projectName={project.name}
          onClose={() => setLifecycleAction(null)}
        />
      )}
      <CreateProjectModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        editingProjectId={projectId}
      />

      <div className="flex gap-1 overflow-x-auto border-b border-[#E5E7EB]">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`whitespace-nowrap border-b-2 px-4 py-2.5 text-[13px] font-medium transition-colors ${
              tab === t.key
                ? "border-[#5665F8] text-[#111827]"
                : "border-transparent text-[#6B7280] hover:text-[#111827]"
            }`}
          >
            {t.label}
            {t.key === "approvals" && waitingHere > 0 && (
              <span
                aria-label={`${waitingHere} waiting for your review`}
                className="ml-1.5 rounded-full bg-[#DC2626] px-1.5 text-[10px] font-semibold leading-[16px] text-white"
              >
                {waitingHere}
              </span>
            )}
          </button>
        ))}
      </div>

      {tab === "overview" && <OverviewTab project={project} tasks={taskList} />}
      {tab === "tasks" && (
        <>
          <div className="flex justify-end">
            <AddTaskFromProject projectId={projectId} />
          </div>
          <TasksTab tasks={taskList} loading={tasks.isLoading} />
        </>
      )}
      {tab === "files" && (
        <FilesTab
          projectId={projectId}
          files={files.data ?? []}
          loading={files.isLoading}
          canUpload={
            viewer?.role === "OWNER" ||
            viewer?.role === "MANAGER" ||
            !!members.data?.some((m) => m.userId === viewer?.userId)
          }
        />
      )}
      {tab === "timeline" && (
        <TimelineTab
          projectId={projectId}
          project={project}
          tasks={taskList}
          milestones={milestones.data ?? []}
          canManage={canManageTeam}
        />
      )}
      {tab === "activity" && (
        <ActivityTab logs={activity.data ?? []} loading={activity.isLoading} />
      )}
      {tab === "team" && (
        <>
          <TeamTab
            projectId={projectId}
            members={members.data ?? []}
            loading={members.isLoading}
            canManage={canManageTeam}
            canAdd={canAddTeam}
          />
          <CoManagersCard
            projectId={projectId}
            managerId={project.managerId ?? null}
            viewerId={viewer?.userId ?? null}
            viewerRole={viewer?.role ?? null}
          />
        </>
      )}
      {tab === "approvals" && (
        <ApprovalsTab
          projectId={projectId}
          tasks={taskList}
          viewerId={viewer?.userId ?? null}
        />
      )}
    </div>
  );
}
