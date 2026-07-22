"use client";

import { Check } from "lucide-react";
import type { ApprovalWorkflowField } from "@/types/approval-workflow";

interface ApprovalWorkflowRowProps {
  title: string;
  subtitle: string;
  field: ApprovalWorkflowField;
  checked: boolean;
  disabled: boolean;
  onChange?: (field: ApprovalWorkflowField, value: boolean) => void;
  isLast?: boolean;
}

export default function ApprovalWorkflowRow({
  title,
  subtitle,
  checked,
  disabled,
  onChange,
  field,
  isLast = false,
}: ApprovalWorkflowRowProps) {
  return (
    <div
      className={`flex h-[52px] items-center gap-3 px-1 ${
        !isLast ? "border-b border-[#E5E7EB]" : ""
      }`}
    >
      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3B82F6]">
        <Check className="h-3.5 w-3.5 text-white" strokeWidth={2.5} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-medium text-[#111827]">{title}</p>
        <p className="text-[11px] text-[#6B7280]">{subtitle}</p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        disabled={disabled || !onChange}
        onClick={() => onChange?.(field, !checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[#3B82F6] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
          checked ? "bg-[#3B82F6]" : "bg-[#D1D5DB]"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}
