"use client";

import { AlertCircle, RefreshCw } from "lucide-react";
import type { WorkingSchedule } from "../types/working-schedule.types";
import WorkingScheduleForm from "./WorkingScheduleForm";

export default function WorkingScheduleCard({
  schedule,
  workingDays,
  loading,
  error,
  onRetry,
  onSave,
  isSaving,
  saveError,
}: {
  schedule: WorkingSchedule | null;
  workingDays: string[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onSave: (data: WorkingSchedule) => void;
  isSaving?: boolean;
  saveError?: string | null;
}) {
  if (loading) {
    return (
      <div className="flex-1 rounded-[16px] border border-[#E5E7EB] bg-white">
        <div className="animate-pulse p-6">
          <div className="mb-6 space-y-2">
            <div className="h-5 w-56 rounded bg-gray-200" />
            <div className="h-4 w-72 rounded bg-gray-200" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="space-y-4 rounded-[16px] border border-[#E5E7EB] p-5"
              >
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-gray-200" />
                  <div className="space-y-1.5">
                    <div className="h-4 w-24 rounded bg-gray-200" />
                    <div className="h-3 w-36 rounded bg-gray-200" />
                  </div>
                </div>
                {Array.from({ length: 5 }).map((_, j) => (
                  <div key={j} className="h-4 w-full rounded bg-gray-200" />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 rounded-[16px] border border-[#E5E7EB] bg-white p-6">
        <div className="flex flex-col items-center justify-center gap-2 py-12">
          <AlertCircle className="h-8 w-8 text-[#EF4444]" />
          <p className="text-sm font-medium text-[#EF4444]">{error}</p>
          <p className="text-xs text-[#9CA3AF]">Please try again.</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-2 inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D9DBEA] bg-white px-4 text-[13px] font-medium text-[#374151] transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:ring-offset-1"
          >
            <RefreshCw className="h-3 w-3" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1">
      <WorkingScheduleForm
        schedule={schedule}
        workingDays={workingDays}
        onSave={onSave}
        isSaving={isSaving}
        saveError={saveError}
      />
    </div>
  );
}
