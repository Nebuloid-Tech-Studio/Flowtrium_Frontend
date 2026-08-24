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
  submitLabel = "Save",
  submittingLabel = "Creating...",
}: Props) {
  return (
    <div className="flex items-center justify-between border-t border-[#E5E7EB] px-6 py-4">
      <button
        type="button"
        onClick={onCancel}
        className="h-[38px] rounded-lg border border-[#E5E7EB] bg-white px-5 text-[13px] font-medium text-[#374151] transition-colors hover:bg-gray-50"
      >
        Cancel
      </button>
      <button
        type="submit"
        disabled={isSaving}
        className="inline-flex h-[38px] items-center gap-2 rounded-lg bg-[#030526] px-5 text-[13px] font-medium text-white transition-colors hover:bg-[#0a0f3a] disabled:opacity-50"
      >
        {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
        {isSaving ? submittingLabel : submitLabel}
      </button>
    </div>
  );
}
