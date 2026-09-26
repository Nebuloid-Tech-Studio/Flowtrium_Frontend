"use client";

import { useEffect, useState } from "react";
import ProjectDefaultsCard from "@/components/settings/project-settings/project-defaults/ProjectDefaultsCard";
import ProjectDefaultsEmpty from "@/components/settings/project-settings/project-defaults/ProjectDefaultsEmpty";
import ProjectDefaultsError from "@/components/settings/project-settings/project-defaults/ProjectDefaultsError";
import ProjectDefaultsSkeleton from "@/components/settings/project-settings/project-defaults/ProjectDefaultsSkeleton";
import PageHeader from "@/components/navigation/PageHeader";
import ProjectSettingsNav from "@/components/settings/ProjectSettingsNav";
import { useProjectDefaults } from "@/hooks/useProjectDefaults";
import { useUpdateProjectDefaults } from "@/hooks/useUpdateProjectDefaults";
import { useAppSelector } from "@/lib/store/hooks";
import { decodeAccessToken } from "@/lib/utils";

export default function ProjectDefaultsPage() {
  const { data: defaults, isLoading, error, refetch } = useProjectDefaults();
  const {
    save,
    isSaving,
    error: saveError,
    reset: resetSave,
  } = useUpdateProjectDefaults();

  const reduxRole = useAppSelector((state) => state.auth.user?.role);
  const [tokenRole, setTokenRole] = useState<string | undefined>(undefined);
  const userRole = reduxRole || tokenRole;

  useEffect(() => {
    setTokenRole(decodeAccessToken()?.role);
  }, []);

  const canEdit = userRole === "OWNER" || userRole === "ADMIN";

  async function handleFieldChange(field: string, value: unknown) {
    if (!defaults) return;
    resetSave();
    try {
      await save({ [field]: value } as Parameters<typeof save>[0]);
    } catch {
      // error handled via saveError from hook
    }
  }

  const errorStatus = error ? (error as { status?: number }).status : undefined;
  const errorMessage = error
    ? (error as { message?: string }).message
    : undefined;

  return (
    <div className="space-y-[16px]">
      <PageHeader
        breadcrumbs={[
          { label: "Settings", href: "/settings" },
          { label: "Project Settings", href: "/settings/projects" },
        ]}
        title="Project Defaults"
        subtitle="Set default values that apply to newly created projects."
      />

      <div className="flex gap-5">
        <ProjectSettingsNav />

        <div className="min-w-0 flex-1">
          {isLoading && <ProjectDefaultsSkeleton />}

          {!isLoading && errorStatus === 403 && (
            <ProjectDefaultsError statusCode={403} />
          )}

          {!isLoading && errorStatus === 404 && (
            <ProjectDefaultsError statusCode={404} message={errorMessage} />
          )}

          {!isLoading && error && !errorStatus && (
            <ProjectDefaultsError
              statusCode={500}
              message={errorMessage}
              onRetry={() => refetch()}
            />
          )}

          {!isLoading && !error && !defaults && <ProjectDefaultsEmpty />}

          {!isLoading && !error && defaults && (
            <ProjectDefaultsCard
              defaults={defaults}
              isSaving={isSaving}
              onFieldChange={canEdit ? handleFieldChange : undefined}
            />
          )}

          {saveError && (
            <div className="fixed bottom-4 right-4 z-50 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 shadow-lg">
              <p className="text-[12px] font-medium text-[#EF4444]">
                {(saveError as { message?: string }).message ||
                  "Failed to save project defaults."}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
