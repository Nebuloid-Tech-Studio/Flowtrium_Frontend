"use client";

import { Check } from "lucide-react";
import type { ApprovalWorkflow } from "@/types/approval-workflow";
import ApprovalWorkflowPreview from "./ApprovalWorkflowPreview";

interface ApprovalWorkflowCardProps {
  workflow: ApprovalWorkflow;
  /** Kept so the page can pass the same props; the rules below are fixed and no longer switchable. */
  isSaving?: boolean;
  onToggle?: unknown;
}

// These describe how approval works in the app today. They are not switches: the app always
// enforces them, so showing toggles would promise settings that do nothing.
const RULES: { title: string; description: string }[] = [
  {
    title: "Every submitted task needs one approval",
    description:
      "The assignee submits the task for review. It can't be completed without that approval.",
  },
  {
    title: "The project manager or the Owner approves",
    description:
      "Either one can approve. An approval completes the task straight away.",
  },
  {
    title: "The Owner can reopen a completed task",
    description:
      "Reopening needs a comment. The task returns to the assignee with that comment and the earlier files.",
  },
];

export default function ApprovalWorkflowCard({ workflow }: ApprovalWorkflowCardProps) {
  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
      <div className="mb-5">
        <h2 className="text-[16px] font-semibold text-[#111827]">
          Approval Workflow
        </h2>
        <p className="mt-1 text-[13px] text-[#6B7280]">
          How tasks are reviewed and completed in every project.
        </p>
      </div>

      <div className="flex gap-5">
        <ul className="min-w-0 flex-1 space-y-4">
          {RULES.map((rule) => (
            <li key={rule.title} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3B82F6]">
                <Check className="h-3.5 w-3.5 text-white" strokeWidth={2.5} />
              </span>
              <div>
                <p className="text-[13px] font-medium text-[#111827]">
                  {rule.title}
                </p>
                <p className="mt-0.5 text-[12px] text-[#6B7280]">
                  {rule.description}
                </p>
              </div>
            </li>
          ))}
        </ul>

        <div className="w-[240px] shrink-0 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4">
          <ApprovalWorkflowPreview workflow={workflow} />
        </div>
      </div>
    </div>
  );
}
