"use client";

import OrganizationInformationCard from "../components/OrganizationInformationCard";
import OrganizationSidebar from "../components/OrganizationSidebar";
import { useOrganization } from "../hooks/useOrganization";
import type { OrganizationSettings } from "../types/organization.types";

export default function OrganizationSettingsPage() {
  const {
    data: organization,
    isLoading,
    error,
    refetch,
    save,
    isSaving,
    saveError,
    resetSave,
  } = useOrganization();

  async function handleSave(data: OrganizationSettings) {
    resetSave();
    try {
      await save(data);
    } catch {
      // error handled via saveError from hook
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[16px] font-semibold text-[#111827]">
          Settings / Organization Settings / Organizational Information
        </h1>
        <p className="mt-[4px] text-[12px] text-[#6B7280]">
          Manage your workspace and system preferences.
        </p>
      </div>

      <div className="flex gap-4">
        <OrganizationSidebar active="organization-information" />
        <OrganizationInformationCard
          organization={organization ?? null}
          loading={isLoading}
          error={
            error
              ? (error as { message?: string }).message ||
                "Unable to load organization."
              : null
          }
          onRetry={() => refetch()}
          onSave={handleSave}
          isSaving={isSaving}
          saveError={
            saveError
              ? (saveError as { message?: string }).message ||
                "Failed to save organization."
              : null
          }
        />
      </div>
    </div>
  );
}
