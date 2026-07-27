"use client";

import { type Control, useController } from "react-hook-form";
import { cn } from "@/lib/utils";
import type { ProjectCreateFormValues } from "./CreateProjectForm";

const PRIORITIES = [
  { value: "LOW", label: "Low", color: "#3B82F6" },
  { value: "MEDIUM", label: "Medium", color: "#22C55E" },
  { value: "HIGH", label: "High", color: "#EF4444" },
] as const;

interface Props {
  control: Control<ProjectCreateFormValues>;
  error?: string;
}

export default function ProjectPrioritySelector({ control, error }: Props) {
  const { field } = useController({ control, name: "priority" });

  return (
    <div>
      <label className="mb-2 block text-[13px] font-medium text-[#374151]">
        Priority <span className="text-[#EF4444]">*</span>
      </label>
      <div className="flex gap-0 overflow-hidden rounded-xl border border-[#E5E7EB] w-fit">
        {PRIORITIES.map((p) => {
          const selected = field.value === p.value;
          return (
            <button
              key={p.value}
              type="button"
              onClick={() => field.onChange(p.value)}
              className={cn(
                "flex h-[42px] items-center gap-2 px-6 text-[13px] font-medium transition-colors border-r border-[#E5E7EB] last:border-r-0",
                selected
                  ? "bg-white"
                  : "bg-[#F9FAFB] text-[#6B7280] hover:bg-gray-100",
              )}
            >
              <span
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: p.color }}
              />
              <span className={selected ? "text-[#111827]" : ""}>
                {p.label}
              </span>
              {selected && (
                <span className="ml-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#EEF2FF]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#6366F1]" />
                </span>
              )}
            </button>
          );
        })}
      </div>
      {error && <p className="mt-1 text-[11px] text-[#EF4444]">{error}</p>}
    </div>
  );
}
