"use client";

import { Loader2 } from "lucide-react";

interface Props {
  onCancel: () => void;
  isSaving: boolean;
  submitLabel?: string;
  submittingLabel?: string;
}

export default function ProjectFooter({
  onCancel,
  isSaving,
  submitLabel = "Next",
  submittingLabel = "Creating...",
}: Props) {
  return (
    <div className="flex items-center justify-between border-t border-[#E5E7EB] px-6 py-4">
      <button
        type="button"
        onClick={onCancel}
        className="h-[42px] rounded-[10px] border border-[#E5E7EB] bg-white px-6 text-[13px] font-medium text-[#374151] transition-colors hover:bg-gray-50"
      >
        Cancel
      </button>
      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled
          title="Coming Soon"
          className="h-[42px] cursor-not-allowed rounded-[10px] border border-[#E5E7EB] bg-[#F9FAFB] px-6 text-[13px] font-medium text-[#9CA3AF] transition-colors"
        >
          Save as Draft
        </button>
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex h-[42px] items-center gap-2 rounded-[10px] bg-[#5665F8] px-6 text-[13px] font-medium text-white transition-colors hover:bg-[#4F46E5] disabled:opacity-50"
        >
          {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
          {isSaving ? submittingLabel : submitLabel}
          {!isSaving && <span className="ml-1">→</span>}
        </button>
      </div>
    </div>
  );
}
