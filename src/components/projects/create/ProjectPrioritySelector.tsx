"use client";

import { type Control, useController } from "react-hook-form";
import { cn } from "@/lib/utils";
import type { ProjectCreateFormValues } from "./CreateProjectForm";

const PRIORITIES = [
  { value: "LOW", label: "Low", color: "#2563EB", bg: "#DBEAFE", border: "#93C5FD" },
  { value: "MEDIUM", label: "Medium", color: "#16A34A", bg: "#DCFCE7", border: "#86EFAC" },
  { value: "HIGH", label: "High", color: "#DC2626", bg: "#FEE2E2", border: "#FCA5A5" },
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
                "flex h-[42px] items-center gap-2 px-6 text-[13px] font-medium transition-all border-r border-[#E5E7EB] last:border-r-0",
                selected
                  ? "border-2"
                  : "bg-white text-[#6B7280] hover:bg-gray-50",
              )}
              style={
                selected
                  ? { backgroundColor: p.bg, borderColor: p.border, color: p.color }
                  : undefined
              }
            >
              <span
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: p.color }}
              />
              <span
                style={selected ? { fontWeight: 700 } : undefined}
              >
                {p.label}
              </span>
            </button>
          );
        })}
      </div>
      {error && <p className="mt-1 text-[11px] text-[#EF4444]">{error}</p>}
    </div>
  );
}
