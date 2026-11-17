"use client";

import { type FormEvent, useEffect, useState, useCallback } from "react";
import {
  X,
  ChevronDown,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import {
  createProjectTemplate,
  updateProjectTemplate,
  getProjectTemplateById,
  getDepartmentOptionsForTemplates,
  getRoleOptions,
} from "@/services/project-template.service";
import type {
  DepartmentOption,
  RoleOption,
  ProjectTemplateTask,
} from "@/types/project-template";

interface ProjectTemplateModalProps {
  open: boolean;
  mode: "create" | "edit";
  templateId?: string | null;
  onClose: () => void;
  onSaved: () => void;
}

interface FormErrors {
  name?: string;
  taskName?: string;
}

interface TaskRow {
  key: string;
  taskName: string;
  description: string;
  defaultRoleId: number | null;
  priority: string;
  sortOrder: number;
}

let taskKeyCounter = 0;
function nextTaskKey(): string {
  taskKeyCounter += 1;
  return `task-${taskKeyCounter}`;
}

const CATEGORIES = [
  { value: "WEB_DEVELOPMENT", label: "Web Development" },
  { value: "MOBILE_APP", label: "Mobile App" },
  { value: "MARKETING", label: "Marketing" },
  { value: "UI_UX", label: "UI/UX" },
  { value: "CUSTOM", label: "Custom" },
];

const STATUSES = [
  { value: "ON_TRACK", label: "On Track" },
  { value: "AT_RISK", label: "At Risk" },
  { value: "ON_HOLD", label: "On Hold" },
];

const PRIORITIES = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "URGENT", label: "Urgent" },
];

export default function ProjectTemplateModal({
  open,
  mode,
  templateId,
  onClose,
  onSaved,
}: ProjectTemplateModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("CUSTOM");
  const [defaultDepartmentId, setDefaultDepartmentId] = useState<number | null>(
    null,
  );
  const [defaultStatus, setDefaultStatus] = useState("ON_TRACK");
  const [tasks, setTasks] = useState<TaskRow[]>([]);
  const [errors, setErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const [departmentOptions, setDepartmentOptions] = useState<
    DepartmentOption[]
  >([]);
  const [roleOptions, setRoleOptions] = useState<RoleOption[]>([]);

  const [showDeptDropdown, setShowDeptDropdown] = useState(false);
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);

  const loadOptions = useCallback(async () => {
    try {
      const [depts, roles] = await Promise.all([
        getDepartmentOptionsForTemplates(),
        getRoleOptions(),
      ]);
      if (depts.data) setDepartmentOptions(depts.data);
      if (roles.data) setRoleOptions(roles.data);
    } catch {
      // silently fail
    }
  }, []);

  const loadTemplate = useCallback(async () => {
    if (!templateId) return;
    try {
      const res = await getProjectTemplateById(templateId);
      if (res.data) {
        const t = res.data;
        setName(t.name || "");
        setDescription(t.description || "");
        setCategory(t.category || "CUSTOM");
        setDefaultDepartmentId(t.defaultDepartment?.id || null);
        setDefaultStatus(t.defaultStatus || "ON_TRACK");
        if (t.tasks && t.tasks.length > 0) {
          setTasks(
            t.tasks.map((task: ProjectTemplateTask) => ({
              key: nextTaskKey(),
              taskName: task.taskName,
              description: task.description || "",
              defaultRoleId: task.defaultRole?.id || null,
              priority: task.priority,
              sortOrder: task.sortOrder,
            })),
          );
        }
      }
    } catch {
      // silently fail
    }
  }, [templateId]);

  useEffect(() => {
    if (open) {
      setName("");
      setDescription("");
      setCategory("CUSTOM");
      setDefaultDepartmentId(null);
      setDefaultStatus("ON_TRACK");
      setTasks([]);
      setErrors({});
      setServerError(null);
      setShowDeptDropdown(false);
      setShowStatusDropdown(false);
      setShowCategoryDropdown(false);
      loadOptions();
      if (mode === "edit" && templateId) {
        loadTemplate();
      }
    }
  }, [open, mode, templateId, loadOptions, loadTemplate]);

  if (!open) return null;

  function validate(): boolean {
    const newErrors: FormErrors = {};
    if (!name.trim()) newErrors.name = "Template name is required";
    const hasEmptyTask = tasks.some((t) => !t.taskName.trim());
    if (hasEmptyTask) newErrors.taskName = "All tasks must have a name";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function addTask() {
    setTasks([
      ...tasks,
      {
        key: nextTaskKey(),
        taskName: "",
        description: "",
        defaultRoleId: null,
        priority: "MEDIUM",
        sortOrder: tasks.length,
      },
    ]);
  }

  function removeTask(key: string) {
    setTasks(tasks.filter((t) => t.key !== key));
  }

  function updateTask(key: string, field: keyof TaskRow, value: unknown) {
    setTasks(
      tasks.map((t) => (t.key === key ? { ...t, [field]: value } : t)),
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    setServerError(null);
    try {
      const payload = {
        name: name.trim(),
        description: description.trim() || undefined,
        category,
        defaultDepartmentId,
        defaultStatus,
        tasks: tasks.map((t, i) => ({
          taskName: t.taskName.trim(),
          description: t.description.trim() || undefined,
          defaultRoleId: t.defaultRoleId || undefined,
          priority: t.priority,
          sortOrder: t.sortOrder ?? i,
        })),
      };

      if (mode === "create") {
        await createProjectTemplate(payload);
      } else if (templateId) {
        await updateProjectTemplate(templateId, payload);
      }

      onSaved();
      onClose();
    } catch (err: unknown) {
      const apiErr = err as {
        message?: string;
        status?: number;
        errors?: string[];
      };
      if (apiErr?.status === 409) {
        setServerError(apiErr.message || "Template already exists");
      } else if (apiErr?.errors && apiErr.errors.length > 0) {
        setServerError(apiErr.errors[0]);
      } else {
        setServerError(apiErr?.message || "Failed to save template.");
      }
    } finally {
      setSaving(false);
    }
  }

  const selectedDept = departmentOptions.find(
    (d) => d.id === defaultDepartmentId,
  );
  const selectedStatus = STATUSES.find((s) => s.value === defaultStatus);
  const selectedCategory = CATEGORIES.find((c) => c.value === category);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        onKeyDown={(e) => {
          if (e.key === "Escape") onClose();
        }}
        role="button"
        tabIndex={0}
        aria-label="Close modal"
      />

      {/* Modal */}
      <div className="relative flex w-[900px] max-h-[90vh] flex-col rounded-2xl bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#E5E7EB] px-6 py-5">
          <div>
            <h2 className="text-[18px] font-semibold text-[#111827]">
              Settings / Projects /{" "}
              {mode === "create" ? "Create Template" : "Edit Template"}
            </h2>
            <p className="mt-1 text-[13px] text-[#6B7280]">
              {mode === "create"
                ? "Create a new project template with reusable tasks."
                : "Update template information and tasks."}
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

        {/* Body */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto px-6 py-5 space-y-6"
        >
          {/* Section 1: Template Information */}
          <div className="rounded-xl border border-[#E5E7EB] p-5 space-y-4">
            <h3 className="text-[14px] font-semibold text-[#111827]">
              Template Information
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-[6px] block text-[13px] font-medium text-[#374151]">
                  Template Name <span className="text-[#EF4444]">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Template Name"
                  className={`h-[42px] w-full rounded-[10px] border ${
                    errors.name ? "border-[#EF4444]" : "border-[#b8bdf8]"
                  } bg-white px-4 text-[13px] text-[#111827] outline-none placeholder:text-[#9CA3AF] focus:border-[#5665F8] transition-colors`}
                />
                {errors.name && (
                  <p className="mt-1 text-[11px] text-[#EF4444]">
                    {errors.name}
                  </p>
                )}
              </div>
              <div>
                <label className="mb-[6px] block text-[13px] font-medium text-[#374151]">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief description of this template"
                  rows={3}
                  className="w-full rounded-[10px] border border-[#b8bdf8] bg-white px-4 py-3 text-[13px] text-[#111827] outline-none placeholder:text-[#9CA3AF] focus:border-[#5665F8] transition-colors resize-none"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Configuration */}
          <div className="rounded-xl border border-[#E5E7EB] p-5 space-y-4">
            <h3 className="text-[14px] font-semibold text-[#111827]">
              Configuration
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Default Department */}
              <div>
                <label className="mb-[6px] block text-[13px] font-medium text-[#374151]">
                  Default Department
                </label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setShowDeptDropdown(!showDeptDropdown);
                      setShowStatusDropdown(false);
                      setShowCategoryDropdown(false);
                    }}
                    className="flex h-[42px] w-full items-center justify-between rounded-[10px] border border-[#b8bdf8] bg-white px-4 text-left text-[13px] text-[#111827] outline-none hover:border-[#5665F8] transition-colors"
                  >
                    {selectedDept ? (
                      <span>{selectedDept.name}</span>
                    ) : (
                      <span className="text-[#9CA3AF]">Select Department</span>
                    )}
                    <ChevronDown className="h-4 w-4 text-[#6B7280]" />
                  </button>
                  {showDeptDropdown && (
                    <div className="absolute top-full left-0 z-50 mt-1 w-full rounded-xl border border-[#E5E7EB] bg-white shadow-lg">
                      <div className="max-h-[200px] overflow-y-auto p-2">
                        <button
                          type="button"
                          onClick={() => {
                            setDefaultDepartmentId(null);
                            setShowDeptDropdown(false);
                          }}
                          className={`flex w-full items-center rounded-lg px-3 py-2 text-left text-[13px] hover:bg-[#F3F4F6] transition-colors ${
                            defaultDepartmentId === null
                              ? "bg-[#EEF2FF] font-medium"
                              : "text-[#374151]"
                          }`}
                        >
                          None
                        </button>
                        {departmentOptions.map((dept) => (
                          <button
                            key={dept.id}
                            type="button"
                            onClick={() => {
                              setDefaultDepartmentId(dept.id);
                              setShowDeptDropdown(false);
                            }}
                            className={`flex w-full items-center rounded-lg px-3 py-2 text-left text-[13px] hover:bg-[#F3F4F6] transition-colors ${
                              defaultDepartmentId === dept.id
                                ? "bg-[#EEF2FF] font-medium text-[#111827]"
                                : "text-[#374151]"
                            }`}
                          >
                            {dept.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Status */}
              <div>
                <label className="mb-[6px] block text-[13px] font-medium text-[#374151]">
                  Default Status
                </label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setShowStatusDropdown(!showStatusDropdown);
                      setShowDeptDropdown(false);
                      setShowCategoryDropdown(false);
                    }}
                    className="flex h-[42px] w-full items-center justify-between rounded-[10px] border border-[#b8bdf8] bg-white px-4 text-left text-[13px] text-[#111827] outline-none hover:border-[#5665F8] transition-colors"
                  >
                    {selectedStatus ? (
                      <span>{selectedStatus.label}</span>
                    ) : (
                      <span className="text-[#9CA3AF]">Select Status</span>
                    )}
                    <ChevronDown className="h-4 w-4 text-[#6B7280]" />
                  </button>
                  {showStatusDropdown && (
                    <div className="absolute top-full left-0 z-50 mt-1 w-full rounded-xl border border-[#E5E7EB] bg-white shadow-lg">
                      <div className="p-2">
                        {STATUSES.map((s) => (
                          <button
                            key={s.value}
                            type="button"
                            onClick={() => {
                              setDefaultStatus(s.value);
                              setShowStatusDropdown(false);
                            }}
                            className={`flex w-full items-center rounded-lg px-3 py-2 text-left text-[13px] hover:bg-[#F3F4F6] transition-colors ${
                              defaultStatus === s.value
                                ? "bg-[#EEF2FF] font-medium text-[#111827]"
                                : "text-[#374151]"
                            }`}
                          >
                            {s.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="mb-[6px] block text-[13px] font-medium text-[#374151]">
                  Category
                </label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setShowCategoryDropdown(!showCategoryDropdown);
                      setShowDeptDropdown(false);
                      setShowStatusDropdown(false);
                    }}
                    className="flex h-[42px] w-full items-center justify-between rounded-[10px] border border-[#b8bdf8] bg-white px-4 text-left text-[13px] text-[#111827] outline-none hover:border-[#5665F8] transition-colors"
                  >
                    {selectedCategory ? (
                      <span>{selectedCategory.label}</span>
                    ) : (
                      <span className="text-[#9CA3AF]">Select Category</span>
                    )}
                    <ChevronDown className="h-4 w-4 text-[#6B7280]" />
                  </button>
                  {showCategoryDropdown && (
                    <div className="absolute top-full left-0 z-50 mt-1 w-full rounded-xl border border-[#E5E7EB] bg-white shadow-lg">
                      <div className="p-2">
                        {CATEGORIES.map((c) => (
                          <button
                            key={c.value}
                            type="button"
                            onClick={() => {
                              setCategory(c.value);
                              setShowCategoryDropdown(false);
                            }}
                            className={`flex w-full items-center rounded-lg px-3 py-2 text-left text-[13px] hover:bg-[#F3F4F6] transition-colors ${
                              category === c.value
                                ? "bg-[#EEF2FF] font-medium text-[#111827]"
                                : "text-[#374151]"
                            }`}
                          >
                            {c.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Tasks */}
          <div className="rounded-xl border border-[#E5E7EB] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[14px] font-semibold text-[#111827]">
                Tasks ({tasks.length})
              </h3>
              <button
                type="button"
                onClick={addTask}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#374151] hover:bg-gray-50 transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Task
              </button>
            </div>

            {errors.taskName && (
              <p className="text-[11px] text-[#EF4444]">{errors.taskName}</p>
            )}

            {tasks.length > 0 && (
              <div className="overflow-x-auto rounded-lg border border-[#E5E7EB]">
                <table className="w-full">
                  <thead>
                    <tr className="bg-[#F9FAFB]">
                      <th className="px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                        Task Name
                      </th>
                      <th className="px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                        Description
                      </th>
                      <th className="px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                        Default Role
                      </th>
                      <th className="px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                        Priority
                      </th>
                      <th className="w-12 px-3 py-2.5" />
                    </tr>
                  </thead>
                  <tbody>
                    {tasks.map((task) => (
                      <tr
                        key={task.key}
                        className="border-t border-[#E5E7EB] hover:bg-[#F9FAFB] transition-colors"
                      >
                        <td className="px-3 py-2">
                          <input
                            type="text"
                            value={task.taskName}
                            onChange={(e) =>
                              updateTask(task.key, "taskName", e.target.value)
                            }
                            placeholder="Task name"
                            className="h-[36px] w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-[12px] text-[#111827] outline-none focus:border-[#5665F8] transition-colors"
                          />
                        </td>
                        <td className="px-3 py-2">
                          <input
                            type="text"
                            value={task.description}
                            onChange={(e) =>
                              updateTask(
                                task.key,
                                "description",
                                e.target.value,
                              )
                            }
                            placeholder="Description"
                            className="h-[36px] w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-[12px] text-[#111827] outline-none focus:border-[#5665F8] transition-colors"
                          />
                        </td>
                        <td className="px-3 py-2">
                          <select
                            value={task.defaultRoleId || ""}
                            onChange={(e) =>
                              updateTask(
                                task.key,
                                "defaultRoleId",
                                e.target.value ? Number(e.target.value) : null,
                              )
                            }
                            className="h-[36px] w-full appearance-none rounded-lg border border-[#E5E7EB] bg-white px-3 text-[12px] text-[#111827] outline-none focus:border-[#5665F8] transition-colors"
                          >
                            <option value="">No Role</option>
                            {roleOptions.map((role) => (
                              <option key={role.id} value={role.id}>
                                {role.name}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-3 py-2">
                          <select
                            value={task.priority}
                            onChange={(e) =>
                              updateTask(task.key, "priority", e.target.value)
                            }
                            className="h-[36px] w-full appearance-none rounded-lg border border-[#E5E7EB] bg-white px-3 text-[12px] text-[#111827] outline-none focus:border-[#5665F8] transition-colors"
                          >
                            {PRIORITIES.map((p) => (
                              <option key={p.value} value={p.value}>
                                {p.label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-3 py-2">
                          <button
                            type="button"
                            onClick={() => removeTask(task.key)}
                            className="flex h-8 w-8 items-center justify-center rounded-md text-[#6B7280] hover:bg-[#FEF2F2] hover:text-[#EF4444] transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tasks.length === 0 && (
              <p className="py-6 text-center text-[12px] text-[#9CA3AF]">
                No tasks added. Click &quot;Add Task&quot; to add template
                tasks.
              </p>
            )}
          </div>

          {/* Server Error */}
          {serverError && (
            <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] text-[#EF4444]">
              {serverError}
            </div>
          )}
        </form>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-[#E5E7EB] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="h-[38px] rounded-lg border border-[#E5E7EB] bg-white px-5 text-[13px] font-medium text-[#374151] hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving}
            className="inline-flex h-[38px] items-center gap-2 rounded-lg bg-[#030526] px-5 text-[13px] font-medium text-white hover:bg-[#0a0f3a] disabled:opacity-50 transition-colors"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
