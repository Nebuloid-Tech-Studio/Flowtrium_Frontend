"use client";

import { FolderKanban } from "lucide-react";
import { useEffect, useState } from "react";
import ApprovalWorkflowCard from "@/components/settings/project-settings/approval-workflow/ApprovalWorkflowCard";
import ApprovalWorkflowEmpty from "@/components/settings/project-settings/approval-workflow/ApprovalWorkflowEmpty";
import ApprovalWorkflowError from "@/components/settings/project-settings/approval-workflow/ApprovalWorkflowError";
import ApprovalWorkflowSkeleton from "@/components/settings/project-settings/approval-workflow/ApprovalWorkflowSkeleton";
import { useApprovalWorkflow } from "@/hooks/useApprovalWorkflow";
import { useUpdateApprovalWorkflow } from "@/hooks/useUpdateApprovalWorkflow";
import { useAppSelector } from "@/lib/store/hooks";
import { decodeAccessToken } from "@/lib/utils";
import type { ApprovalWorkflowField } from "@/types/approval-workflow";

const sidebarItems = [
  {
    label: "Project Templates",
    href: "/settings/projects/project-templates",
    active: false,
  },
  {
    label: "Project Statuses",
    href: "/settings/projects/project-statuses",
    active: false,
  },
  {
    label: "Approval Workflow",
    href: "/settings/projects/approval-workflow",
    active: true,
  },
  { label: "Project Defaults", href: "/settings/projects/project-defaults", active: false },
];

export default function ApprovalWorkflowPage() {
  const { data: workflow, isLoading, error, refetch } = useApprovalWorkflow();
  const {
    save,
    isSaving,
    error: saveError,
    reset: resetSave,
  } = useUpdateApprovalWorkflow();

  const reduxRole = useAppSelector((state) => state.auth.user?.role);
  const [tokenRole, setTokenRole] = useState<string | undefined>(undefined);
  const userRole = reduxRole || tokenRole;

  useEffect(() => {
    setTokenRole(decodeAccessToken()?.role);
  }, []);

  const canEdit = userRole === "OWNER" || userRole === "ADMIN";

  async function handleToggle(field: ApprovalWorkflowField, value: boolean) {
    if (!workflow) return;
    resetSave();
    try {
      await save({ [field]: value });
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
      <header className="flex h-[72px] items-center justify-between">
        <div>
          <h1 className="text-[22px] font-semibold text-[#111827]">
            Settings / Project Settings / Project Workflow
          </h1>
          <p className="mt-[2px] text-[13px] text-[#6B7280]">
            Manage your workspace and system preferences.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="relative flex h-9 w-9 items-center justify-center rounded-lg text-[#030526] hover:bg-gray-100 transition-colors"
          >
            <svg
              className="h-[18px] w-[18px]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              role="img"
              aria-label="Notifications"
            >
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#EF4444]" />
          </button>
          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#030526] hover:bg-gray-100 transition-colors"
          >
            <svg
              className="h-[18px] w-[18px]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              role="img"
              aria-label="Theme"
            >
              <circle cx="12" cy="12" r="10" fill="#F97316" stroke="none" />
              <circle cx="12" cy="12" r="4" fill="white" />
            </svg>
          </button>
        </div>
      </header>

      <div className="flex gap-5">
        <div className="w-[240px] shrink-0">
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
            <div className="mb-3 flex items-center gap-2">
              <FolderKanban className="h-5 w-5 text-[#3B82F6]" />
              <h3 className="text-[14px] font-semibold text-[#111827]">
                Project Settings
              </h3>
            </div>
            <nav className="space-y-1">
              {sidebarItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className={`block rounded-lg px-3 py-2 text-[13px] transition-colors ${
                    item.active
                      ? "bg-[#EEF2FF] font-medium text-[#3B82F6]"
                      : "text-[#6B7280] hover:bg-[#F9FAFB] hover:text-[#374151]"
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>
        </div>

        <div className="min-w-0 flex-1">
          {isLoading && <ApprovalWorkflowSkeleton />}

          {!isLoading && errorStatus === 403 && (
            <ApprovalWorkflowError statusCode={403} />
          )}

          {!isLoading && errorStatus === 404 && (
            <ApprovalWorkflowError statusCode={404} message={errorMessage} />
          )}

          {!isLoading && error && !errorStatus && (
            <ApprovalWorkflowError
              statusCode={500}
              message={errorMessage}
              onRetry={() => refetch()}
            />
          )}

          {!isLoading && !error && !workflow && <ApprovalWorkflowEmpty />}

          {!isLoading && !error && workflow && (
            <ApprovalWorkflowCard
              workflow={workflow}
              isSaving={isSaving}
              onToggle={canEdit ? handleToggle : undefined}
            />
          )}

          {saveError && (
            <div className="fixed bottom-4 right-4 z-50 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 shadow-lg">
              <p className="text-[12px] font-medium text-[#EF4444]">
                {(saveError as { message?: string }).message ||
                  "Failed to save approval workflow."}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
