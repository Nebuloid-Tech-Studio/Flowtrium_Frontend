"use client";

import { useCallback } from "react";
import PageHeader from "@/components/navigation/PageHeader";
import OrganizationSidebar from "../components/OrganizationSidebar";
import WorkingScheduleCard from "../components/WorkingScheduleCard";
import { useWorkingDays } from "../hooks/useWorkingDays";
import { useWorkingSchedule } from "../hooks/useWorkingSchedule";
import type { WorkingSchedule } from "../types/working-schedule.types";

export default function WorkingSchedulePage() {
  const wd = useWorkingDays();
  const ws = useWorkingSchedule();

  const loading = wd.isLoading || ws.isLoading;
  const error = wd.error || ws.error;

  const handleSave = useCallback(
    async (data: WorkingSchedule) => {
      ws.resetSave();
      try {
        await ws.save(data);
      } catch {
        // error handled via saveError from hook
      }
    },
    [ws],
  );

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[
          { label: "Settings", href: "/settings" },
          { label: "Organization Settings", href: "/settings/organization" },
        ]}
        title="Working Schedule"
        subtitle="Configure your organization's working days, shift timings and attendance schedule."
      />

      <div className="flex gap-4">
        <OrganizationSidebar active="working-schedule" />
        <WorkingScheduleCard
          schedule={ws.data ?? null}
          workingDays={wd.days}
          loading={loading}
          error={
            error
              ? (error as { message?: string }).message ||
                "Unable to load working schedule."
              : null
          }
          onRetry={() => {
            wd.refetch();
            ws.refetch();
          }}
          onSave={handleSave}
          isSaving={ws.isSaving}
          saveError={
            ws.saveError
              ? (ws.saveError as { message?: string }).message ||
                "Failed to save working schedule."
              : null
          }
        />
      </div>
    </div>
  );
}
