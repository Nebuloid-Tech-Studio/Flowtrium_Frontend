"use client";

import PageHeader from "@/components/navigation/PageHeader";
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
      <PageHeader
        breadcrumbs={[
          { label: "Settings", href: "/settings" },
          { label: "Organization Settings" },
        ]}
        title="Organizational Information"
        subtitle="Manage your workspace and system preferences."
      />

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
              ? // The server lists the failing fields in `errors`; show those rather than "Validation failed".
                (saveError as { errors?: string[] }).errors?.join(" ") ||
                (saveError as { message?: string }).message ||
                "Failed to save organization."
              : null
          }
        />
      </div>
    </div>
  );
}
