"use client";

import type {
  ApprovalWorkflow,
  ApprovalWorkflowField,
} from "@/types/approval-workflow";
import ApprovalWorkflowPreview from "./ApprovalWorkflowPreview";
import ApprovalWorkflowRow from "./ApprovalWorkflowRow";

interface ApprovalWorkflowCardProps {
  workflow: ApprovalWorkflow;
  isSaving: boolean;
  onToggle?: (field: ApprovalWorkflowField, value: boolean) => void;
}

const workflowRows: {
  title: string;
  subtitle: string;
  field: ApprovalWorkflowField;
}[] = [
  {
    title: "Approval Required Before Completion",
    subtitle: "Project Must Be Approved Before Being Marked Completed",
    field: "approvalRequiredBeforeCompletion",
  },
  {
    title: "Multi-Level Approval",
    subtitle: "Require Multiple Approvals Before Completion",
    field: "multiLevelApproval",
  },
  {
    title: "Auto Notify Manager",
    subtitle: "Automatically Notify Manager When Approval Is Requested",
    field: "autoNotifyManager",
  },
  {
    title: "Auto Notify Admin",
    subtitle: "Automatically Notify Admin When Approval Is Requested",
    field: "autoNotifyAdmin",
  },
];

export default function ApprovalWorkflowCard({
  workflow,
  isSaving,
  onToggle,
}: ApprovalWorkflowCardProps) {
  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
      <div className="mb-5">
        <h2 className="text-[16px] font-semibold text-[#111827]">
          Approval Workflow
        </h2>
        <p className="mt-1 text-[13px] text-[#6B7280]">
          Manage project workflow stages and their order.
        </p>
      </div>

      <div className="flex gap-5">
        <div className="min-w-0 flex-1">
          {workflowRows.map((row, index) => (
            <ApprovalWorkflowRow
              key={row.field}
              title={row.title}
              subtitle={row.subtitle}
              field={row.field}
              checked={workflow[row.field]}
              disabled={isSaving}
              onChange={onToggle}
              isLast={index === workflowRows.length - 1}
            />
          ))}
        </div>

        <div className="w-[240px] shrink-0 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4">
          <ApprovalWorkflowPreview workflow={workflow} />
        </div>
      </div>
    </div>
  );
}
