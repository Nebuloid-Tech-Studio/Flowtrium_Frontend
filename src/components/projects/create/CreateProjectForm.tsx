"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";
import type { FormEvent } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import type { ProjectCreateData, ProjectCreatePayload } from "@/types/project-create";
import type { ProjectDetail } from "@/types/project";
import ProjectAttachmentUpload from "./ProjectAttachmentUpload";
import ProjectBasicInformation from "./ProjectBasicInformation";
import ProjectDescription from "./ProjectDescription";
import ProjectFooter from "./ProjectFooter";
import ProjectPrioritySelector from "./ProjectPrioritySelector";

const createProjectSchema = z.object({
  name: z.string().min(1, "Project name is required").max(150),
  projectType: z.string().min(1, "Project type is required"),
  departmentId: z.string().min(1, "Department is required"),
  managerId: z.string().min(1, "Manager is required"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  priority: z.string().min(1, "Priority is required"),
  description: z.string().max(2000).optional(),
});

export type ProjectCreateFormValues = z.infer<typeof createProjectSchema>;

interface Props {
  data: ProjectCreateData;
  onClose: () => void;
  onCreated?: () => void;
  create: (values: ProjectCreatePayload) => Promise<unknown>;
  isCreating: boolean;
  update: (params: { id: string; data: ProjectCreatePayload }) => Promise<unknown>;
  isUpdating: boolean;
  editingProjectId: string | null;
  project: ProjectDetail | null;
}

export default function CreateProjectForm({
  data,
  onClose,
  onCreated,
  create,
  isCreating,
  update,
  isUpdating,
  editingProjectId,
  project,
}: Props) {
  const isEditMode = !!editingProjectId;

  function getDefaultValues(): ProjectCreateFormValues {
    if (isEditMode && project) {
      return {
        name: project.name,
        projectType: project.projectType || "",
        departmentId: project.departmentId ? String(project.departmentId) : "",
        managerId: String(project.managerId),
        startDate: project.startDate || "",
        endDate: project.endDate || "",
        priority: project.priority,
        description: project.description || "",
      };
    }
    return {
      name: "",
      projectType: "",
      departmentId: data.defaults.department
        ? String(data.defaults.department.id)
        : "",
      managerId: data.defaults.projectManager
        ? String(data.defaults.projectManager.id)
        : "",
      startDate: "",
      endDate: "",
      priority: data.defaults.priority || "MEDIUM",
      description: "",
    };
  }

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ProjectCreateFormValues>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: getDefaultValues(),
  });

  async function onSubmit(values: ProjectCreateFormValues) {
    const payload: ProjectCreatePayload = {
      name: values.name,
      description: values.description || undefined,
      managerId: Number(values.managerId),
      priority: values.priority,
      projectType: values.projectType,
      departmentId: Number(values.departmentId),
      startDate: values.startDate,
      endDate: values.endDate,
    };

    try {
      if (isEditMode && editingProjectId) {
        await update({ id: editingProjectId, data: payload });
      } else {
        await create(payload);
      }
      onCreated?.();
      onClose();
    } catch {
      // error handled by mutation
    }
  }

  const isSaving = isCreating || isUpdating;
  const title = isEditMode ? "Projects / Edit Project" : "Projects / Create New Project";
  const submitLabel = isEditMode ? "Save Changes" : "Next";
  const submittingLabel = isEditMode ? "Saving..." : "Creating...";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        role="button"
        tabIndex={0}
        aria-label="Close modal"
        onKeyDown={(e) => {
          if (e.key === "Escape") onClose();
        }}
      />

      <div className="relative flex w-[920px] max-h-[90vh] flex-col rounded-[24px] border border-[#E5E7EB] bg-white shadow-[0_4px_24px_rgba(0,0,0,0.08)]">
        <div className="flex items-start justify-between border-b border-[#E5E7EB] px-6 py-5">
          <div>
            <h2 className="text-[18px] font-semibold text-[#111827]">
              {title}
            </h2>
            <p className="mt-1 text-[13px] text-[#6B7280]">
              Configure your project, define scope, assign a team, and set
              milestones to ensure successful delivery.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6B7280] hover:bg-gray-100 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            handleSubmit(onSubmit)();
          }}
          className="flex flex-1 flex-col overflow-y-auto"
        >
          <div className="flex-1 space-y-6 px-6 py-5">
            <ProjectBasicInformation
              control={control}
              errors={
                Object.fromEntries(
                  Object.entries(errors).map(([k, v]) => [k, v?.message]),
                ) as Record<string, string | undefined>
              }
            />
            <ProjectPrioritySelector
              control={control}
              error={errors.priority?.message}
            />
            <ProjectAttachmentUpload />
            <ProjectDescription
              control={control}
              error={errors.description?.message}
            />
          </div>
          <ProjectFooter
            onCancel={onClose}
            isSaving={isSaving}
            submitLabel={submitLabel}
            submittingLabel={submittingLabel}
          />
        </form>
      </div>
    </div>
  );
}