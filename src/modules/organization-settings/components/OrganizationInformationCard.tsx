"use client";

import { AlertCircle, RefreshCw } from "lucide-react";
import type { OrganizationSettings } from "../types/organization.types";
import OrganizationForm from "./OrganizationForm";

export default function OrganizationInformationCard({
  organization,
  loading,
  error,
  onRetry,
  onSave,
  isSaving,
  saveError,
}: {
  organization: OrganizationSettings | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onSave: (data: OrganizationSettings) => void;
  isSaving?: boolean;
  saveError?: string | null;
}) {
  if (loading) {
    return (
      <div className="flex-1 rounded-xl border border-[#E5E7EB] bg-white p-6">
        <div className="animate-pulse space-y-6">
          <div className="space-y-2">
            <div className="h-5 w-44 rounded bg-gray-200" />
            <div className="h-4 w-64 rounded bg-gray-200" />
          </div>
          <div className="flex items-start gap-5">
            <div className="flex flex-col items-center gap-3">
              <div className="h-20 w-20 rounded-xl bg-gray-200" />
              <div className="h-8 w-[120px] rounded-lg bg-gray-200" />
            </div>
            <div className="grid flex-1 grid-cols-2 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="space-y-[6px]">
                  <div className="h-3 w-24 rounded bg-gray-200" />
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

  return (
    <div className="flex-1 rounded-xl border border-[#E5E7EB] bg-white p-6">
      <OrganizationForm
        organization={organization}
        onSave={onSave}
        isSaving={isSaving}
        saveError={saveError}
      />
    </div>
  );
}
