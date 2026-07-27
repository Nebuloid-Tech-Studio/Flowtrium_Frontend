"use client";

import { Calendar } from "lucide-react";
import { useMemo } from "react";
import { type Control, useController } from "react-hook-form";
import { useProjectCreate } from "@/hooks/use-project-create";
import type {
  ProjectCreateDepartment,
  ProjectCreateManager,
} from "@/types/project-create";
import type { ProjectCreateFormValues } from "./CreateProjectForm";

const PROJECT_TYPES = [
  "Software Development",
  "Marketing",
  "Design",
  "HR",
  "Sales",
];

interface Props {
  control: Control<ProjectCreateFormValues>;
  errors: Record<string, string | undefined>;
}

export default function ProjectBasicInformation({ control, errors }: Props) {
  const { field: nameField } = useController({ control, name: "name" });
  const { field: typeField } = useController({ control, name: "projectType" });
  const { field: deptField } = useController({ control, name: "departmentId" });
  const { field: mgrField } = useController({ control, name: "managerId" });
  const { field: startField } = useController({ control, name: "startDate" });
  const { field: endField } = useController({ control, name: "endDate" });

  const { data } = useProjectCreate();

  const departments: ProjectCreateDepartment[] = data?.departments ?? [];
  const managers: ProjectCreateManager[] = data?.projectManagers ?? [];

  const duration = useMemo(() => {
    if (!startField.value || !endField.value) return null;
    const s = new Date(startField.value as string);
    const e = new Date(endField.value as string);
    if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime()) || e < s)
      return null;
    const days = Math.ceil((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
    return days;
  }, [startField.value, endField.value]);

  return (
    <div className="space-y-4">
      {/* Row 1: Name + Code */}
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col">
          <label className="mb-[6px] text-[13px] font-medium text-[#374151]">
            Project Name <span className="text-[#EF4444]">*</span>
          </label>
          <input
            type="text"
            value={nameField.value || ""}
            onChange={(e) => nameField.onChange(e.target.value)}
            placeholder="Enter project name"
            className={`h-[42px] w-full rounded-[10px] border bg-white px-4 text-[13px] text-[#111827] outline-none transition-colors placeholder:text-[#9CA3AF] focus:border-[#5665F8] ${
              errors.name ? "border-[#EF4444]" : "border-[#b8bdf8]"
            }`}
          />
          {errors.name && (
            <p className="mt-1 text-[11px] text-[#EF4444]">{errors.name}</p>
          )}
        </div>
        <div className="flex flex-col">
          <label className="mb-[6px] text-[13px] font-medium text-[#374151]">
            Project Code <span className="text-[#EF4444]">*</span>
          </label>
          <input
            type="text"
            value="Auto Generated"
            disabled
            className="h-[42px] w-full rounded-[10px] border border-[#D8DCE8] bg-[#F9FAFB] px-4 text-[13px] text-[#9CA3AF] outline-none"
          />
        </div>
      </div>

      {/* Row 2: Type + Department */}
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col">
          <label className="mb-[6px] text-[13px] font-medium text-[#374151]">
            Project Type <span className="text-[#EF4444]">*</span>
          </label>
          <div className="relative">
            <select
              value={typeField.value || ""}
              onChange={(e) => typeField.onChange(e.target.value)}
              className={`h-[42px] w-full appearance-none rounded-[10px] border bg-white px-4 text-[13px] text-[#111827] outline-none transition-colors focus:border-[#5665F8] ${
                errors.projectType ? "border-[#EF4444]" : "border-[#b8bdf8]"
              }`}
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236B7280' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
                backgroundRepeat: "no-repeat",
                backgroundPosition: "right 12px center",
              }}
            >
              <option value="">Select type</option>
              {PROJECT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          {errors.projectType && (
            <p className="mt-1 text-[11px] text-[#EF4444]">
              {errors.projectType}
            </p>
          )}
        </div>
        <div className="flex flex-col">
          <label className="mb-[6px] text-[13px] font-medium text-[#374151]">
            Department <span className="text-[#EF4444]">*</span>
          </label>
          <div className="relative">
            <select
              value={deptField.value || ""}
              onChange={(e) => deptField.onChange(e.target.value)}
              className={`h-[42px] w-full appearance-none rounded-[10px] border bg-white px-4 text-[13px] text-[#111827] outline-none transition-colors focus:border-[#5665F8] ${
                errors.departmentId ? "border-[#EF4444]" : "border-[#b8bdf8]"
              }`}
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236B7280' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
                backgroundRepeat: "no-repeat",
                backgroundPosition: "right 12px center",
              }}
            >
              <option value="">Select department</option>
              {departments.map((d) => (
                <option key={d.id} value={String(d.id)}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          {errors.departmentId && (
            <p className="mt-1 text-[11px] text-[#EF4444]">
              {errors.departmentId}
            </p>
          )}
        </div>
      </div>

      {/* Row 3: Manager */}
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col">
          <label className="mb-[6px] text-[13px] font-medium text-[#374151]">
            Manager <span className="text-[#EF4444]">*</span>
          </label>
          <div className="relative">
            <select
              value={mgrField.value || ""}
              onChange={(e) => mgrField.onChange(e.target.value)}
              className={`h-[42px] w-full appearance-none rounded-[10px] border bg-white px-4 text-[13px] text-[#111827] outline-none transition-colors focus:border-[#5665F8] ${
                errors.managerId ? "border-[#EF4444]" : "border-[#b8bdf8]"
              }`}
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236B7280' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
                backgroundRepeat: "no-repeat",
                backgroundPosition: "right 12px center",
              }}
            >
              <option value="">Select manager</option>
              {managers.map((m) => (
                <option key={m.id} value={String(m.id)}>
                  {m.firstName} {m.lastName}
                </option>
              ))}
            </select>
          </div>
          {errors.managerId && (
            <p className="mt-1 text-[11px] text-[#EF4444]">
              {errors.managerId}
            </p>
          )}
        </div>
      </div>

      {/* Row 4: Dates + Duration */}
      <div className="grid grid-cols-[1fr_1fr_200px] gap-4">
        <div className="flex flex-col">
          <label className="mb-[6px] text-[13px] font-medium text-[#374151]">
            Start Date <span className="text-[#EF4444]">*</span>
          </label>
          <div className="relative">
            <input
              type="date"
              value={(startField.value as string) || ""}
              onChange={(e) => startField.onChange(e.target.value)}
              className={`h-[42px] w-full rounded-[10px] border bg-white px-4 pr-10 text-[13px] text-[#111827] outline-none transition-colors focus:border-[#5665F8] ${
                errors.startDate ? "border-[#EF4444]" : "border-[#b8bdf8]"
              }`}
            />
            <Calendar className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
          </div>
          {errors.startDate && (
            <p className="mt-1 text-[11px] text-[#EF4444]">
              {errors.startDate}
            </p>
          )}
        </div>
        <div className="flex flex-col">
          <label className="mb-[6px] text-[13px] font-medium text-[#374151]">
            End Date <span className="text-[#EF4444]">*</span>
          </label>
          <div className="relative">
            <input
              type="date"
              value={(endField.value as string) || ""}
              onChange={(e) => endField.onChange(e.target.value)}
              className={`h-[42px] w-full rounded-[10px] border bg-white px-4 pr-10 text-[13px] text-[#111827] outline-none transition-colors focus:border-[#5665F8] ${
                errors.endDate ? "border-[#EF4444]" : "border-[#b8bdf8]"
              }`}
            />
            <Calendar className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
          </div>
          {errors.endDate && (
            <p className="mt-1 text-[11px] text-[#EF4444]">{errors.endDate}</p>
          )}
        </div>
        <div className="flex flex-col">
          <label className="mb-[6px] text-[13px] font-medium text-[#374151]">
            Estimated Duration <span className="text-[#EF4444]">*</span>
          </label>
          <div className="flex h-[42px] items-center rounded-[10px] border border-[#D8DCE8] bg-[#F9FAFB] px-4 text-[13px] text-[#6B7280]">
            {duration !== null ? `${duration} Days` : "—"}
          </div>
        </div>
      </div>
    </div>
  );
}
