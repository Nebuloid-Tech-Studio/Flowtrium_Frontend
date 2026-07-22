"use client";

import { Check } from "lucide-react";
import type { ApprovalWorkflow } from "@/types/approval-workflow";

interface ApprovalWorkflowPreviewProps {
  workflow: ApprovalWorkflow;
}

interface PreviewStep {
  title: string;
  subtitle: string;
}

function getPreviewSteps(workflow: ApprovalWorkflow): PreviewStep[] {
  if (!workflow.approvalRequiredBeforeCompletion) {
    return [
      { title: "Project Completion", subtitle: "Project Marked As Completed" },
      { title: "Completed", subtitle: "Project is Completed" },
    ];
  }

  const steps: PreviewStep[] = [
    { title: "Project Completion", subtitle: "Project Marked As Completed" },
  ];

  steps.push({
    title: "Manager Approval",
    subtitle: "Project Manager Reviews",
  });

  if (workflow.multiLevelApproval && workflow.ownerApprovalRequired) {
    steps.push({
      title: "Owner Approval",
      subtitle: "Project Owner Reviews",
    });
  }

  steps.push({ title: "Completed", subtitle: "Project is Completed" });

  return steps;
}

export default function ApprovalWorkflowPreview({
  workflow,
}: ApprovalWorkflowPreviewProps) {
  const steps = getPreviewSteps(workflow);

  return (
    <div>
      <h3 className="mb-4 text-[14px] font-semibold text-[#111827]">
        Approval Flow Preview
      </h3>
      <div className="space-y-0">
        {steps.map((step, index) => (
          <div key={`${step.title}-${index}`}>
            <div className="flex items-start gap-3">
              <div className="flex flex-col items-center">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3B82F6]">
                  <Check className="h-3.5 w-3.5 text-white" strokeWidth={2.5} />
                </div>
                {index < steps.length - 1 && (
                  <div className="mt-1 h-6 w-px bg-[#D1D5DB]" />
                )}
              </div>
              <div className="min-w-0 pb-2">
                <p className="text-[12px] font-medium text-[#111827]">
                  {step.title}
                </p>
                <p className="text-[10px] text-[#6B7280]">{step.subtitle}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
