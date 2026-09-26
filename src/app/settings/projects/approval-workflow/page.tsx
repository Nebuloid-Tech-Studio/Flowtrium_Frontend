"use client";

import { useEffect, useState } from "react";
import ApprovalWorkflowCard from "@/components/settings/project-settings/approval-workflow/ApprovalWorkflowCard";
import ApprovalWorkflowEmpty from "@/components/settings/project-settings/approval-workflow/ApprovalWorkflowEmpty";
import ApprovalWorkflowError from "@/components/settings/project-settings/approval-workflow/ApprovalWorkflowError";
import ApprovalWorkflowSkeleton from "@/components/settings/project-settings/approval-workflow/ApprovalWorkflowSkeleton";
import PageHeader from "@/components/navigation/PageHeader";
import ProjectSettingsNav from "@/components/settings/ProjectSettingsNav";
import { useApprovalWorkflow } from "@/hooks/useApprovalWorkflow";
import { useUpdateApprovalWorkflow } from "@/hooks/useUpdateApprovalWorkflow";
import { useAppSelector } from "@/lib/store/hooks";
import { decodeAccessToken } from "@/lib/utils";
import type { ApprovalWorkflowField } from "@/types/approval-workflow";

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
      <PageHeader
        breadcrumbs={[
          { label: "Settings", href: "/settings" },
          { label: "Project Settings", href: "/settings/projects" },
        ]}
        title="Approval Workflow"
        subtitle="Configure how project deliverables are reviewed and approved."
      />

      <div className="flex gap-5">
        <ProjectSettingsNav />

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
