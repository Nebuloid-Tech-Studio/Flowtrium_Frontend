"use client";

import { AlertCircle, RefreshCw } from "lucide-react";

interface Props {
  error: { status?: number; message?: string } | null;
  onRetry: () => void;
}

export default function CreateProjectError({ error, onRetry }: Props) {
  const status = error?.status;
  const message = error?.message || "Something went wrong";

  let title = "Error";
  let description = "Failed to load project data.";

  if (status === 403) {
    title = "Access Denied";
    description = "You don't have permission to create projects.";
  } else if (status === 404) {
    title = "Project Settings Not Configured";
    description =
      "Please configure project defaults before creating a project.";
  } else if (status && status >= 500) {
    title = "Server Error";
    description = message;
  } else {
    description = message;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="relative w-full max-w-[480px] rounded-[24px] border border-[#E5E7EB] bg-white p-8 shadow-[0_4px_24px_rgba(0,0,0,0.08)]">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FEF2F2]">
            <AlertCircle className="h-7 w-7 text-[#EF4444]" />
          </div>
          <h3 className="mt-4 text-[16px] font-semibold text-[#111827]">
            {title}
          </h3>
          <p className="mt-2 text-[13px] text-[#6B7280]">{description}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-6 inline-flex h-[38px] items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-5 text-[13px] font-medium text-[#374151] transition-colors hover:bg-gray-50"
          >
            <RefreshCw className="h-4 w-4" />
            Retry
          </button>
        </div>
      </div>
    </div>
  );
}
