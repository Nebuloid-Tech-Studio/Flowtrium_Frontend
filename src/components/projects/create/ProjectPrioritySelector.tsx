"use client";

import { type Control, useController } from "react-hook-form";
import { cn } from "@/lib/utils";
import type { ProjectCreateFormValues } from "./CreateProjectForm";

const PRIORITIES = [
  { value: "LOW", label: "Low", color: "#2563EB", bg: "#2563EB", border: "#2563EB" },
  { value: "MEDIUM", label: "Medium", color: "#16A34A", bg: "#16A34A", border: "#16A34A" },
  { value: "HIGH", label: "High", color: "#DC2626", bg: "#DC2626", border: "#DC2626" },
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
      <div className="flex gap-2">
        {PRIORITIES.map((p) => {
          const selected = field.value === p.value;
          return (
            <button
              key={p.value}
              type="button"
              onClick={() => field.onChange(p.value)}
              className={cn(
                "flex h-[38px] flex-1 items-center justify-center gap-2 rounded-full border px-5 text-[13px] font-medium transition-all duration-150 cursor-pointer select-none",
                selected
                  ? "text-white shadow-sm"
                  : "border-[#D1D5DB] bg-white text-[#6B7280] hover:bg-gray-50",
              )}
              style={
                selected
                  ? {
                      backgroundColor: p.bg,
                      borderColor: p.border,
                    }
                  : undefined
              }
            >
              <span
                className="h-[10px] w-[10px] rounded-full shrink-0"
                style={{ backgroundColor: selected ? "#fff" : p.color }}
              />
              {p.label}
            </button>
          );
        })}
      </div>
      {error && <p className="mt-1 text-[11px] text-[#EF4444]">{error}</p>}
    </div>
  );
}
