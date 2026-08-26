"use client";

import { RefreshCw } from "lucide-react";
import AlertBanner from "@/components/dashboard/AlertBanner";
import OperationalSummary from "@/components/dashboard/OperationalSummary";
import ProjectsTable from "@/components/dashboard/ProjectsTable";
import RightSidebar from "@/components/dashboard/RightSidebar";
import StatsCards from "@/components/dashboard/StatsCards";
import WelcomeSection from "@/components/dashboard/WelcomeSection";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { useDashboard } from "@/hooks/use-dashboard";
import { isDateOverdue, getEffectiveDeadline } from "@/lib/project-status";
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

export default function DashboardContent({ refreshKey }: { refreshKey?: number }) {
  const { data, loading, error, refetch } = useDashboard(refreshKey);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-[40px] w-72 animate-pulse rounded-lg bg-gray-100" />
        <div className="h-[56px] animate-pulse rounded-xl bg-gray-100" />
        <div className="grid grid-cols-4 gap-4">
          {Array.from({ length: 4 }, (_, i) => (
            <div
              key={i}
              className="h-[76px] animate-pulse rounded-xl bg-gray-100"
            />
          ))}
        </div>
        <div className="h-[520px] animate-pulse rounded-xl bg-gray-100" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <Card className="flex flex-col items-center justify-center gap-3 px-4 py-16 text-center">
        <p className="text-[13px] font-medium text-[#080D69]">
          {error || "Unable to load dashboard."}
        </p>
        <Button variant="outline" size="sm" className="gap-2" onClick={refetch}>
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </Button>
      </Card>
    );
  }

  const summary = {
    ...data.summary,
    delayedProjects: countDelayedProjects(data.projects),
  };

  return (
    <>
      <WelcomeSection name={data.currentUser?.name ?? null} />
      <AlertBanner alerts={data.alerts} />
      <div
        className="grid gap-4"
        style={{
          gridTemplateColumns: "minmax(0,1fr) 300px",
          alignItems: "start",
        }}
      >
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