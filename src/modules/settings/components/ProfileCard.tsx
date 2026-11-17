"use client";

import { AlertCircle, RefreshCw } from "lucide-react";
import type { UserProfile } from "../types/profile.types";
import ProfileForm from "./ProfileForm";

export default function ProfileCard({
  profile,
  loading,
  error,
  onRetry,
  onSave,
  isSaving,
  saveError,
}: {
  profile: UserProfile | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onSave: (data: { fullName: string; email: string; phone: string }) => void;
  isSaving?: boolean;
  saveError?: string | null;
}) {
  if (loading) {
    return (
      <div className="flex-1 rounded-xl border border-[#E5E7EB] bg-white p-6">
        <div className="animate-pulse space-y-6">
          <div className="space-y-2">
            <div className="h-5 w-40 rounded bg-gray-200" />
            <div className="h-4 w-64 rounded bg-gray-200" />
          </div>
          <div className="flex items-start gap-6">
            <div className="h-[72px] w-[72px] rounded-full bg-gray-200" />
            <div className="grid flex-1 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="space-y-[6px]">
                  <div className="h-3 w-20 rounded bg-gray-200" />
                  <div className="h-10 w-full rounded-lg bg-gray-200" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 rounded-xl border border-[#E5E7EB] bg-white p-6">
        <div className="flex flex-col items-center justify-center gap-2 py-12">
          <AlertCircle className="h-8 w-8 text-[#EF4444]" />
          <p className="text-sm font-medium text-[#EF4444]">{error}</p>
          <p className="text-xs text-[#9CA3AF]">Please try again.</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-2 inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D9DBEA] bg-white px-4 text-[13px] font-medium text-[#374151] transition-colors hover:bg-gray-50"
          >
            <RefreshCw className="h-3 w-3" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="flex-1 rounded-xl border border-[#E5E7EB] bg-white p-6">
      <ProfileForm
        profile={profile}
        onSave={onSave}
        isSaving={isSaving}
        saveError={saveError}
      />
    </div>
  );
}
