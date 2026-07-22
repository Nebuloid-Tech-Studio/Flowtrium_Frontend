"use client";

import type { ProjectDefaults } from "@/types/project-defaults";
import ProjectDefaultsDepartmentSelect from "./ProjectDefaultsDepartmentSelect";
import ProjectDefaultsManagerSelect from "./ProjectDefaultsManagerSelect";
import ProjectDefaultsPrioritySelect from "./ProjectDefaultsPrioritySelect";
import ProjectVisibilityCards from "./ProjectVisibilityCards";

interface ProjectDefaultsCardProps {
  defaults: ProjectDefaults;
  isSaving: boolean;
  onFieldChange?: (field: string, value: unknown) => void;
}

export default function ProjectDefaultsCard({
  defaults,
  isSaving,
  onFieldChange,
}: ProjectDefaultsCardProps) {
  const disabled = isSaving || !onFieldChange;

  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
      <div className="mb-6">
        <h2 className="text-[16px] font-semibold text-[#111827]">
          Project Defaults.
        </h2>
        <p className="mt-1 text-[13px] text-[#6B7280]">
          Set default values for all new projects.
        </p>
      </div>

      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-5">
          <ProjectDefaultsPrioritySelect
            value={defaults.defaultPriority}
            disabled={disabled}
            onChange={(val) => onFieldChange?.("defaultPriority", val)}
          />
          <ProjectDefaultsManagerSelect
            value={defaults.defaultProjectManager}
            disabled={disabled}
            onChange={(_manager, managerId) =>
              onFieldChange?.("defaultProjectManagerId", managerId)
            }
          />
        </div>

        <ProjectDefaultsDepartmentSelect
          value={defaults.defaultDepartment}
          disabled={disabled}
          onChange={(_dept, deptId) =>
            onFieldChange?.("defaultDepartmentId", deptId)
          }
        />

        <ProjectVisibilityCards
          value={defaults.defaultVisibility}
          disabled={disabled}
          onChange={(val) => onFieldChange?.("defaultVisibility", val)}
        />
      </div>
    </div>
  );
}
