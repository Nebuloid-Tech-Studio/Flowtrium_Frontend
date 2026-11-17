"use client";

import { Plus, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import AlertBanner from "@/components/dashboard/AlertBanner";
import OperationalSummary from "@/components/dashboard/OperationalSummary";
import ProjectsTable from "@/components/dashboard/ProjectsTable";
import RightSidebar from "@/components/dashboard/RightSidebar";
import StatsCards from "@/components/dashboard/StatsCards";
import WelcomeSection from "@/components/dashboard/WelcomeSection";
import PageHeader from "@/components/navigation/PageHeader";
import CreateProjectModal from "@/components/projects/create/CreateProjectModal";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { useDashboard } from "@/hooks/use-dashboard";
import { notifyProjectCreated } from "@/hooks/use-project-created";
import { getEffectiveDeadline, isDateOverdue } from "@/lib/project-status";
import { decodeAccessToken } from "@/lib/utils";
import type { DashboardProject } from "@/types/dashboard";

/**
 * Recomputes the delayed-projects count from the projects list so the KPI
 * reflects overdue projects even when the backend status hasn't been updated
 * to DELAYED. Backend status is still the source of truth for explicit states.
 */
function countDelayedProjects(projects: DashboardProject[]): number {
  return projects.filter((p) => {
    if (p.status === "COMPLETED") return false;
    if (p.actualCompletionDate) return false;
    const effectiveDeadline = getEffectiveDeadline(p.deadline, p.endDate);
    return (
      p.status === "DELAYED" ||
      (!!effectiveDeadline && isDateOverdue(effectiveDeadline))
    );
  }).length;
}

export default function DashboardContent({
  refreshKey,
}: {
  refreshKey?: number;
}) {
  const { data, loading, error, refetch } = useDashboard(refreshKey);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [canCreateProject, setCanCreateProject] = useState(false);

  // Read after mount: the token is in localStorage, which the server render can't see.
  useEffect(() => {
    const role = decodeAccessToken()?.role;
    setCanCreateProject(role === "OWNER" || role === "MANAGER");
  }, []);

  const pageHeader = (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Here's what's happening with your organization today."
        actions={
          canCreateProject && (
            <Button className="gap-2" onClick={() => setIsCreateOpen(true)}>
              <Plus className="h-4 w-4" />
              New Project
            </Button>
          )
        }
      />
      {canCreateProject && (
        <CreateProjectModal
          open={isCreateOpen}
          onClose={() => setIsCreateOpen(false)}
          onCreated={notifyProjectCreated}
        />
      )}
    </>
  );

  if (loading) {
    return (
      <>
        {pageHeader}
        <div className="space-y-4">
          <div className="h-[40px] w-72 animate-pulse rounded-lg bg-gray-100" />
          <div className="h-[56px] animate-pulse rounded-xl bg-gray-100" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }, (_, i) => (
              <div
                key={i}
                className="h-[76px] animate-pulse rounded-xl bg-gray-100"
              />
            ))}
          </div>
          <div className="h-[520px] animate-pulse rounded-xl bg-gray-100" />
        </div>
      </>
    );
  }

  if (error || !data) {
    return (
      <>
        {pageHeader}
        <Card className="flex flex-col items-center justify-center gap-3 px-4 py-16 text-center">
          <p className="text-[13px] font-medium text-[#080D69]">
            {error || "Unable to load dashboard."}
          </p>
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={refetch}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </Button>
        </Card>
      </>
    );
  }

  const summary = {
    ...data.summary,
    delayedProjects: countDelayedProjects(data.projects),
  };

  return (
    <>
      {pageHeader}
      <WelcomeSection name={data.currentUser?.name ?? null} />
      <AlertBanner alerts={data.alerts} />
      {/* Side by side from 1024px; below that the right-hand panels go under the main column. */}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0">
          <OperationalSummary
            operational={data.operationalSummary}
            health={data.health}
          />
          <StatsCards summary={summary} />
          <ProjectsTable projects={data.projects} />
        </div>
        <div className="min-w-0">
          <RightSidebar
            upcomingDeadlines={data.upcomingDeadlines}
            pendingApprovals={data.pendingApprovals}
            recentActivity={data.recentActivity}
          />
        </div>
      </div>
    </>
  );
}
