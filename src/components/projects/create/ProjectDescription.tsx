"use client";

import { type Control, useController } from "react-hook-form";
import type { ProjectCreateFormValues } from "./CreateProjectForm";

const MAX_CHARS = 2000;

interface Props {
  control: Control<ProjectCreateFormValues>;
  error?: string;
}

export default function ProjectDescription({ control, error }: Props) {
  const { field } = useController({ control, name: "description" });
  const charCount = ((field.value as string) || "").length;

  return (
    <div>
      <label className="mb-2 block text-[13px] font-medium text-[#374151]">
        Project Description <span className="text-[#EF4444]">*</span>
      </label>
      <textarea
        value={field.value || ""}
        onChange={(e) => field.onChange(e.target.value)}
        placeholder="Describe your project, goals, and key deliverables..."
        rows={5}
        className={`w-full resize-none rounded-[10px] border bg-white px-4 py-3 text-[13px] text-[#111827] outline-none transition-colors placeholder:text-[#9CA3AF] focus:border-[#5665F8] ${
          error ? "border-[#EF4444]" : "border-[#b8bdf8]"
        }`}
      />
      <div className="mt-1 flex items-center justify-between">
        {error ? (
          <p className="text-[11px] text-[#EF4444]">{error}</p>
        ) : (
          <span />
        )}
        <span
          className={`text-[11px] ${
            charCount > MAX_CHARS ? "text-[#EF4444]" : "text-[#9CA3AF]"
          }`}
        >
          {charCount} / {MAX_CHARS}
        </span>
      </div>
    </div>
  );
}
