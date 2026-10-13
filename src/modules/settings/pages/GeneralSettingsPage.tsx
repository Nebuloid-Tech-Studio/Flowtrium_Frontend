"use client";

import PageHeader from "@/components/navigation/PageHeader";
import ProfileCard from "../components/ProfileCard";
import ProfileSidebar from "../components/ProfileSidebar";
import { useProfile } from "../hooks/useProfile";
import ChangePasswordCard from "../components/ChangePasswordCard";

export default function GeneralSettingsPage() {
  const {
    data: profile,
    isLoading,
    error,
    refetch,
    save,
    isSaving,
    saveError,
    resetSave,
  } = useProfile();

  async function handleSave(data: {
    fullName: string;
    email: string;
    phone: string;
  }) {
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
          { label: "General Settings" },
        ]}
        title="Personal Profile"
        subtitle="Manage your workspace and system preferences."
      />

      <div className="flex gap-4">
        <ProfileSidebar />
        <div className="flex flex-1 flex-col gap-4">
          <ProfileCard
            profile={profile ?? null}
            loading={isLoading}
            error={
              error
                ? (error as { message?: string }).message ||
                  "Unable to load profile."
                : null
            }
            onRetry={() => refetch()}
            onSave={handleSave}
            isSaving={isSaving}
            saveError={
              saveError
                ? (saveError as { message?: string }).message ||
                  "Failed to save profile."
                : null
            }
          />
          <ChangePasswordCard />
        </div>
      </div>
    </div>
  );
}
