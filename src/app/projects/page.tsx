"use client";

import ProjectsAlertBanner from "@/components/projects/ProjectsAlertBanner";
import ProjectsDataTable from "@/components/projects/ProjectsDataTable";
import ProjectsHeader from "@/components/projects/ProjectsHeader";
import ProjectsKPICards from "@/components/projects/ProjectsKPICards";
import { useProjects } from "@/hooks/use-projects";

export default function ProjectsPage() {
  const {
    projects,
    loading,
    error,
    page,
    totalPages,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    activeProjects,
    delayedProjects,
    upcomingDeadlines,
    onDelete,
    setPage,
  } = useProjects();

  return (
    <div className="space-y-[16px]">
      <ProjectsHeader />
      {delayedProjects > 0 && (
        <ProjectsAlertBanner delayedCount={delayedProjects} />
      )}
      <ProjectsKPICards
        activeProjects={activeProjects}
        delayedProjects={delayedProjects}
        upcomingDeadlines={upcomingDeadlines}
      />
      <ProjectsDataTable
        projects={projects}
        loading={loading}
        error={error}
        page={page}
        totalPages={totalPages}
        search={search}
        selectedStatus={statusFilter}
        onSearchChange={setSearch}
        onStatusChange={setStatusFilter}
        onPageChange={setPage}
        onDelete={onDelete}
      />
    </div>
  );
}
