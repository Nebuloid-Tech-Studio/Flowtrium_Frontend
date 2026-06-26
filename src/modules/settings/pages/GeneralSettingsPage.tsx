"use client";

import ProfileCard from "../components/ProfileCard";
import ProfileSidebar from "../components/ProfileSidebar";
import { useProfile } from "../hooks/useProfile";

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
      <div>
        <h1 className="text-[16px] font-semibold text-[#111827]">
          Settings / General Settings / Personal Profile
        </h1>
        <p className="mt-[4px] text-[12px] text-[#6B7280]">
          Manage your workspace and system preferences.
        </p>
      </div>

      <div className="flex gap-4">
        <ProfileSidebar />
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
      </div>
    </div>
  );
}
