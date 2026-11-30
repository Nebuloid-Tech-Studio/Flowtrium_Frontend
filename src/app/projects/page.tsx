"use client";

import { useCallback, useEffect, useState } from "react";
import CreateProjectModal from "@/components/projects/create/CreateProjectModal";
import ProjectLifecycleDialog from "@/components/projects/ProjectLifecycleDialog";
import ProjectOverviewModal from "@/components/projects/ProjectOverviewModal";
import ProjectsAlertBanner from "@/components/projects/ProjectsAlertBanner";
import ProjectsDataTable from "@/components/projects/ProjectsDataTable";
import ProjectsHeader from "@/components/projects/ProjectsHeader";
import ProjectsKPICards from "@/components/projects/ProjectsKPICards";
import DeleteConfirmationModal from "@/components/shared/DeleteConfirmationModal";
import { useDeleteProject } from "@/hooks/use-delete-project";
import {
  notifyProjectCreated,
  useProjectCreated,
} from "@/hooks/use-project-created";
import { useProjects } from "@/hooks/use-projects";
import { useProjectSummary } from "@/hooks/use-project-summary";
import { canCreateProject, canDeleteProject, canEditProject, type ProjectViewer } from "@/lib/project-access";
import type { LifecycleAction } from "@/lib/project-lifecycle";
import { decodeAccessToken } from "@/lib/utils";
import type { Project } from "@/types/projects";

export default function ProjectsPage() {
  const {
    projects,
    loading,
    error,
    page,
    totalPages,
    search,
    setSearch,
    tab,
    setTab,
    statusFilter,
    setStatusFilter,
    priorityFilter,
    setPriorityFilter,
    onEdit,
    editingProjectId,
    clearEditingProject,
    refetch,
    setPage,
  } = useProjects();

  const {
    remove: deleteProject,
    isDeleting,
    error: deleteError,
    resetError,
  } = useDeleteProject();

  const { summary, refetchSummary } = useProjectSummary();
  // The list is held outside the query cache: after any change, it and the cards are reloaded together.
  const reload = useCallback(() => {
    refetch();
    refetchSummary();
  }, [refetch, refetchSummary]);

  useProjectCreated(reload);

  // Read after mount: the token is in localStorage, which the server render can't see.
  const [viewer, setViewer] = useState<ProjectViewer | null>(null);
  useEffect(() => {
    setViewer(decodeAccessToken());
  }, []);
  const mayCreate = canCreateProject(viewer);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteProjectTarget, setDeleteProjectTarget] =
    useState<Project | null>(null);
  const [viewProjectId, setViewProjectId] = useState<string | null>(null);

  const handleEdit = (id: string) => {
    onEdit(id);
    setIsModalOpen(true);
  };

  const handleNewProject = () => {
    clearEditingProject();
    setIsModalOpen(true);
  };

  // "+ Project" in the top bar links here with ?new=1 to open the form straight away.
  useEffect(() => {
    if (!mayCreate) return;
    const url = new URL(window.location.href);
    if (url.searchParams.get("new") !== "1") return;
    setIsModalOpen(true);
    url.searchParams.delete("new");
    window.history.replaceState(null, "", url.pathname + url.search);
  }, [mayCreate]);

  useEffect(() => {
    if (!mayCreate) return;
    const open = () => {
      clearEditingProject();
      setIsModalOpen(true);
    };
    window.addEventListener("flowtrium:new-project", open);
    return () => window.removeEventListener("flowtrium:new-project", open);
  }, [clearEditingProject, mayCreate]);

  const handleCloseModal = () => {
    setIsModalOpen(false);
    clearEditingProject();
  };

  const handleCreated = () => {
    notifyProjectCreated();
  };

  const handleDeleteClick = (id: string) => {
    const project = projects.find((p) => p.id === id);
    if (project) setDeleteProjectTarget(project);
  };

  const handleView = (id: string) => {
    setViewProjectId(id);
  };

  const [lifecycle, setLifecycle] = useState<{ project: Project; action: LifecycleAction } | null>(null);
  const askLifecycle = (id: string, action: LifecycleAction) => {
    const project = projects.find((p) => p.id === id);
    if (project) setLifecycle({ project, action });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteProjectTarget) return;
    const success = await deleteProject(deleteProjectTarget.id);
    if (success) {
      setDeleteProjectTarget(null);
      reload();
    }
  };

  return (
    <div className="space-y-[16px]">
      <ProjectsHeader onNewProject={mayCreate ? handleNewProject : undefined} />
      {!!summary && summary.delayedProjects > 0 && (
        <ProjectsAlertBanner delayedCount={summary.delayedProjects} />
      )}
      <ProjectsKPICards
        activeProjects={summary?.activeProjects}
        delayedProjects={summary?.delayedProjects}
        pendingApprovals={summary?.pendingApprovals}
        designsAwaitingMyReview={summary?.designsAwaitingMyReview}
        upcomingDeadlines={summary?.upcomingDeadlines}
      />
      <ProjectsDataTable
        projects={projects}
        loading={loading}
        error={error}
        page={page}
        totalPages={totalPages}
        search={search}
        tab={tab}
        onTabChange={setTab}
        tabCounts={summary?.tabs}
        selectedStatus={statusFilter}
        onSearchChange={setSearch}
        onStatusChange={setStatusFilter}
        priority={priorityFilter}
        onPriorityChange={setPriorityFilter}
        onPageChange={setPage}
        onDelete={handleDeleteClick}
        onEdit={handleEdit}
        onView={handleView}
        onComplete={(id) => askLifecycle(id, "complete")}
        onReopen={(id) => askLifecycle(id, "reopen")}
        canEdit={(project) => canEditProject(viewer, project.manager.id)}
        canDelete={canDeleteProject(viewer)}
      />

      {lifecycle && (
        <ProjectLifecycleDialog
          action={lifecycle.action}
          projectId={lifecycle.project.id}
          projectName={lifecycle.project.name}
          onClose={() => setLifecycle(null)}
          // The list is loaded outside the query cache, so it is reloaded here.
          onDone={reload}
        />
      )}

      <CreateProjectModal
        open={isModalOpen}
        onClose={handleCloseModal}
        onCreated={handleCreated}
        editingProjectId={editingProjectId}
      />

      <ProjectOverviewModal
        open={viewProjectId !== null}
        projectId={viewProjectId}
        onClose={() => setViewProjectId(null)}
      />

      <DeleteConfirmationModal
        open={deleteProjectTarget !== null}
        title="Delete Project?"
        description={`Are you sure you want to delete "${deleteProjectTarget?.name}"? This action cannot be undone.`}
        warningItems={[
          "Permanently remove the project",
          "Remove all associated tasks and data",
          "This action cannot be undone",
        ]}
        confirmText="Delete Project"
        confirmLoadingText="Deleting..."
        isLoading={isDeleting}
        error={deleteError}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteProjectTarget(null)}
        onResetError={resetError}
      />
    </div>
  );
}
