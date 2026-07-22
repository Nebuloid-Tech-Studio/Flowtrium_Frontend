"use client";

import { Lock, RefreshCw } from "lucide-react";

interface ApprovalWorkflowErrorProps {
  statusCode?: number;
  message?: string;
  onRetry?: () => void;
}

export default function ApprovalWorkflowError({
  statusCode,
  message,
  onRetry,
}: ApprovalWorkflowErrorProps) {
  if (statusCode === 403) {
    return (
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-6">
        <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FEF2F2]">
            <Lock className="h-7 w-7 text-[#EF4444]" />
          </div>
          <h3 className="text-[16px] font-semibold text-[#111827]">
            Access Denied
          </h3>
          <p className="max-w-sm text-[13px] text-[#6B7280]">
            You don&apos;t have permission to view or edit the approval
            workflow. Contact your administrator for access.
          </p>
        </div>
      </div>
    );
  }

  if (statusCode === 404) {
    return (
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-6">
        <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F3F4F6]">
            <svg
              className="h-7 w-7 text-[#9CA3AF]"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              role="img"
              aria-label="Not found"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z"
              />
            </svg>
          </div>
          <h3 className="text-[16px] font-semibold text-[#111827]">
            Configuration Not Found
          </h3>
          <p className="max-w-sm text-[13px] text-[#6B7280]">
            {message || "Approval workflow configuration could not be found."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-white p-6">
      <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FEF2F2]">
          <svg
            className="h-7 w-7 text-[#EF4444]"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            role="img"
            aria-label="Error"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
            />
          </svg>
        </div>
        <h3 className="text-[16px] font-semibold text-[#111827]">
          Something Went Wrong
        </h3>
        <p className="max-w-sm text-[13px] text-[#6B7280]">
          {message || "An unexpected error occurred. Please try again."}
        </p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-2 inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D9DBEA] bg-white px-4 text-[13px] font-medium text-[#374151] transition-colors hover:bg-gray-50"
          >
            <RefreshCw className="h-3 w-3" />
            Retry
          </button>
        )}
      </div>
    </div>
  );
}
