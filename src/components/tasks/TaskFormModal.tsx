"use client";

import { ChevronDown, Loader2, X } from "lucide-react";
import { type FormEvent, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useActiveUsers } from "@/hooks/use-active-users";
import { useProjectById } from "@/hooks/use-project-by-id";
import type { TaskFilterOption } from "@/hooks/use-task-filter-options";
import { formatCalendarDay, subtaskDeadlineError } from "@/lib/subtask-deadline";

export interface TaskFormData {
  title: string;
  description: string;
  projectId: string;
  assigneeId: string;
  /** Shown when the current assignee is someone the editor cannot pick themselves. */
  assigneeName?: string;
  priority: string;
  deadline: string;
  statusId?: string;
  /** Hours as typed; empty means no estimate. */
  estimatedHours?: string;
}

interface TaskFormModalProps {
  open: boolean;
  mode: "create" | "edit";
  type?: "task" | "subtask";
  onClose: () => void;
  onSubmit: (data: TaskFormData) => Promise<void>;
  initialValues?: Partial<TaskFormData>;
  selectedProjectId?: string;
  projects: TaskFilterOption[];
  statuses: TaskFilterOption[];
  /** Shown instead of the form when it cannot be filled in, for example when no project takes new tasks. */
  notice?: string | null;
  /** People to offer as assignee instead of the usual list (subtasks use the task's own list). */
  assignees?: TaskFilterOption[];
  /** For a subtask: the parent task's deadline. The subtask may not be due after it. */
  parentDeadline?: string | null;
}

const day = (value: string | null | undefined) => (value ? value.slice(0, 10) : "");

const priorityOptions = [
  { id: "URGENT", name: "Urgent" },
  { id: "HIGH", name: "High" },
  { id: "MEDIUM", name: "Medium" },
  { id: "LOW", name: "Low" },
];

const inputClasses =
  "h-[42px] w-full rounded-[10px] border border-[#b8bdf8] bg-white px-4 text-[13px] text-[#111827] outline-none placeholder:text-[#9CA3AF] focus:border-[#5665F8] transition-colors";

const selectClasses =
  "h-[42px] w-full appearance-none rounded-[10px] border border-[#b8bdf8] bg-white px-4 pr-10 text-[13px] text-[#111827] outline-none focus:border-[#5665F8] transition-colors disabled:bg-gray-50 disabled:text-[#9CA3AF]";

function SelectWrapper({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative">
      {children}
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
    </div>
  );
}

export default function TaskFormModal({
  open,
  mode,
  type = "task",
  onClose,
  onSubmit,
  initialValues,
  selectedProjectId,
  projects,
  statuses,
  notice,
  assignees,
  parentDeadline,
}: TaskFormModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [projectId, setProjectId] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [deadline, setDeadline] = useState("");
  const [statusId, setStatusId] = useState("");
  const [estimatedHours, setEstimatedHours] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const projectDetail = useProjectById(projectId);
  const isSubtask = type === "subtask";
  const { users: activeUsers, loading: activeUsersLoading } = useActiveUsers();

  // A subtask's assignees come only from the server's list; never fall back to every user.
  const assigneeOptions: TaskFilterOption[] = useMemo(
    () =>
      assignees ??
      (isSubtask
        ? []
        : activeUsers.map((u) => ({
            id: String(u.id),
            name: u.name,
          }))),
    [activeUsers, assignees, isSubtask],
  );

  useEffect(() => {
    if (open) {
      setTitle(initialValues?.title ?? "");
      setDescription(initialValues?.description ?? "");
      setProjectId(selectedProjectId ?? initialValues?.projectId ?? "");
      setAssigneeId(initialValues?.assigneeId ?? "");
      setPriority(initialValues?.priority ?? "MEDIUM");
      setDeadline(initialValues?.deadline ?? "");
      setStatusId(initialValues?.statusId ?? "");
      setEstimatedHours(initialValues?.estimatedHours ?? "");
      setErrors({});
      setFormError(null);
      setSubmitting(false);
    }
  }, [open, initialValues, selectedProjectId]);

  useEffect(() => {
    const prefillAssigneeId = initialValues?.assigneeId;
    if (
      open &&
      mode === "edit" &&
      prefillAssigneeId &&
      !assigneeId &&
      assigneeOptions.length > 0
    ) {
      if (assigneeOptions.some((o) => o.id === prefillAssigneeId)) {
        setAssigneeId(prefillAssigneeId);
      }
    }
  }, [open, mode, initialValues, assigneeId, assigneeOptions]);

  // A project that has stopped taking tasks leaves the list; the person must choose another.
  useEffect(() => {
    if (!open || mode !== "create" || selectedProjectId || notice) return;
    if (projectId && !projects.some((p) => p.id === projectId)) {
      setProjectId("");
      setAssigneeId("");
    }
  }, [open, mode, selectedProjectId, notice, projectId, projects]);

  if (!open) return null;

  if (notice) {
    return createPortal(
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <button
          type="button"
          className="absolute inset-0 h-full w-full bg-black/50 backdrop-blur-sm"
          onClick={onClose}
          aria-label="Close"
          tabIndex={-1}
        />
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="task-notice-title"
          className="relative w-full max-w-[460px] rounded-2xl bg-white p-6 shadow-2xl"
        >
          <h2 id="task-notice-title" className="text-[18px] font-semibold text-[#111827]">
            Create New Task
          </h2>
          <p role="status" className="mt-3 text-[13px] leading-relaxed text-[#374151]">
            {notice}
          </p>
          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="h-[38px] rounded-lg border border-[#E5E7EB] bg-white px-5 text-[13px] font-medium text-[#374151] hover:bg-gray-50"
            >
              Close
            </button>
          </div>
        </div>
      </div>,
      document.body,
    );
  }

  const projectLocked = mode === "edit" || Boolean(selectedProjectId);

  let departmentLabel = "--";
  if (!projectId) {
    departmentLabel = "Select a project first";
  } else if (projectDetail.isLoading) {
    departmentLabel = "Loading...";
  } else if (projectDetail.data?.department?.name) {
    departmentLabel = projectDetail.data.department.name;
  }

  const assigneeLoading = projectDetail.isLoading || activeUsersLoading;
  const assigneeDisabled =
    !projectId || assigneeLoading || assigneeOptions.length === 0;
  const assigneePlaceholder = !projectId
    ? "Select a project first"
    : assigneeLoading
      ? "Loading assignees..."
      : assigneeOptions.length > 0
        ? "Select assignee"
        : "No assignees available";

  // A task can be created without an assignee; it stays Pending until someone is assigned.
  // New tasks need a deadline; an existing deadline can be changed but not removed.
  const deadlineRequired = mode === "create" || Boolean(initialValues?.deadline);
  // A missing deadline does not grey out the button: clicking it explains what is missing.
  const canSubmit =
    Boolean(title.trim()) &&
    Boolean(projectId) &&
    (mode === "create" || Boolean(statusId));

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (!title.trim()) next.title = "Task name is required";
    if (!projectId) next.projectId = "Project is required";
    if (mode === "edit" && !statusId) next.statusId = "Status is required";
    if (deadlineRequired && !deadline) next.deadline = "Deadline is required";
    // Only a deadline that was changed is checked: an older subtask that already breaks the rule can still be renamed.
    if (isSubtask && day(deadline) !== day(initialValues?.deadline)) {
      const late = subtaskDeadlineError(deadline, parentDeadline);
      if (late) next.deadline = late;
    }
    const hours = Number(estimatedHours);
    if (estimatedHours.trim() && (Number.isNaN(hours) || hours < 0 || hours > 1000)) {
      next.estimatedHours = "Enter hours between 0 and 1000";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleProjectChange(value: string) {
    setProjectId(value);
    setAssigneeId("");
    setErrors((prev) => ({ ...prev, projectId: "", assigneeId: "" }));
  }

  async function handleSubmit(e?: FormEvent) {
    e?.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    setFormError(null);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        projectId,
        assigneeId,
        priority,
        deadline,
        statusId,
        estimatedHours: estimatedHours.trim(),
      });
    } catch (err) {
      setFormError(
        (err as { message?: string })?.message ||
          (mode === "edit"
            ? "Failed to update task."
            : isSubtask
              ? "Failed to add subtask."
              : "Failed to create task."),
      );
      setSubmitting(false);
      return;
    }
    setSubmitting(false);
    onClose();
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center">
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

      <div className="relative flex w-[640px] max-h-[90vh] flex-col rounded-2xl bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#E5E7EB] px-6 py-5">
          <div>
            <h2 className="text-[18px] font-semibold text-[#111827]">
              {mode === "create"
                ? isSubtask
                  ? "Add Subtask"
                  : "Create New Task"
                : isSubtask
                  ? "Edit Subtask"
                  : "Edit Task"}
            </h2>
            <p className="mt-1 text-[13px] text-[#6B7280]">
              {mode === "create"
                ? isSubtask
                  ? "Fill in the details to add a subtask to this task."
                  : "Fill in the details to create a new task."
                : "Update task information below."}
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
          className="flex-1 overflow-y-auto px-6 py-5 space-y-5"
        >
          {/* Task Name */}
          <div>
            <label className="mb-[6px] block text-[13px] font-medium text-[#374151]">
              Task Name <span className="text-[#EF4444]">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={isSubtask ? "Enter subtask name" : "Enter task name"}
              className={`${inputClasses} ${errors.title ? "border-[#EF4444]" : ""}`}
            />
            {errors.title && (
              <p className="mt-1 text-[11px] text-[#EF4444]">{errors.title}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="mb-[6px] block text-[13px] font-medium text-[#374151]">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the task..."
              rows={3}
              className="w-full rounded-[10px] border border-[#b8bdf8] bg-white px-4 py-3 text-[13px] text-[#111827] outline-none placeholder:text-[#9CA3AF] focus:border-[#5665F8] transition-colors resize-none"
            />
          </div>

          {/* Project + Department row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-[6px] block text-[13px] font-medium text-[#374151]">
                Project <span className="text-[#EF4444]">*</span>
              </label>
              <SelectWrapper>
                <select
                  value={projectId}
                  onChange={(e) => handleProjectChange(e.target.value)}
                  disabled={projectLocked}
                  className={`${selectClasses} ${errors.projectId ? "border-[#EF4444]" : ""} ${projectLocked ? "bg-gray-50 opacity-60" : ""}`}
                >
                  <option value="">Select project</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </SelectWrapper>
              {errors.projectId && (
                <p className="mt-1 text-[11px] text-[#EF4444]">
                  {errors.projectId}
                </p>
              )}
            </div>
            <div>
              <label className="mb-[6px] block text-[13px] font-medium text-[#374151]">
                Department
              </label>
              <div className="flex h-[42px] w-full items-center rounded-[10px] border border-[#b8bdf8] bg-gray-50 px-4 text-[13px] text-[#6B7280]">
                {departmentLabel}
              </div>
            </div>
          </div>

          {/* Assignee + Priority row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-[6px] block text-[13px] font-medium text-[#374151]">
                Assignee
              </label>
              <SelectWrapper>
                <select
                  value={assigneeId}
                  onChange={(e) => {
                    setAssigneeId(e.target.value);
                    setErrors((prev) => ({ ...prev, assigneeId: "" }));
                  }}
                  disabled={assigneeDisabled}
                  className={`${selectClasses} ${errors.assigneeId ? "border-[#EF4444]" : ""}`}
                >
                  <option value="">
                    {assigneeDisabled ? assigneePlaceholder : "No assignee"}
                  </option>
                  {assigneeId &&
                    !assigneeLoading &&
                    !assigneeOptions.some((a) => a.id === assigneeId) && (
                      <option value={assigneeId}>
                        {initialValues?.assigneeName || "Current assignee"}
                      </option>
                    )}
                  {assigneeOptions.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </SelectWrapper>
              {!assigneeLoading && assigneeOptions.length === 0 && (
                <p className="mt-1 text-[11px] text-[#9CA3AF]">
                  No active users available in your organization.
                </p>
              )}
              {errors.assigneeId && (
                <p className="mt-1 text-[11px] text-[#EF4444]">
                  {errors.assigneeId}
                </p>
              )}
            </div>
            <div>
              <label className="mb-[6px] block text-[13px] font-medium text-[#374151]">
                Priority
              </label>
              <SelectWrapper>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className={selectClasses}
                >
                  {priorityOptions.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </SelectWrapper>
            </div>
          </div>

          {/* Deadline + estimate */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="task-deadline"
                className="mb-[6px] block text-[13px] font-medium text-[#374151]"
              >
                Deadline{deadlineRequired && <span className="text-[#EF4444]"> *</span>}
              </label>
              {/* A subtask's picker stops at the parent's deadline. Typed dates are kept as entered and checked. */}
              <input
                id="task-deadline"
                type="date"
                value={deadline}
                required={deadlineRequired}
                max={isSubtask && parentDeadline ? day(parentDeadline) : undefined}
                onChange={(e) => {
                  setDeadline(e.target.value);
                  setErrors((prev) => ({
                    ...prev,
                    deadline: isSubtask ? (subtaskDeadlineError(e.target.value, parentDeadline) ?? "") : "",
                  }));
                }}
                className={`${inputClasses} ${errors.deadline ? "border-[#EF4444]" : ""}`}
              />
              {isSubtask && parentDeadline && !errors.deadline && (
                <p className="mt-1 text-[11px] text-[#5F6799]">
                  Parent task deadline: {formatCalendarDay(parentDeadline)}
                </p>
              )}
              {errors.deadline && (
                <p className="mt-1 text-[11px] text-[#EF4444]">{errors.deadline}</p>
              )}
            </div>
            <div>
              <label
                htmlFor="task-estimate"
                className="mb-[6px] block text-[13px] font-medium text-[#374151]"
              >
                Estimated hours
              </label>
              <input
                id="task-estimate"
                type="number"
                min={0}
                max={1000}
                step={0.5}
                value={estimatedHours}
                onChange={(e) => {
                  setEstimatedHours(e.target.value);
                  setErrors((prev) => ({ ...prev, estimatedHours: "" }));
                }}
                placeholder="e.g. 6"
                className={`${inputClasses} ${errors.estimatedHours ? "border-[#EF4444]" : ""}`}
              />
              {errors.estimatedHours && (
                <p className="mt-1 text-[11px] text-[#EF4444]">
                  {errors.estimatedHours}
                </p>
              )}
            </div>
          </div>

          {mode === "edit" && (
            <div>
              <label className="mb-[6px] block text-[13px] font-medium text-[#374151]">
                Status <span className="text-[#EF4444]">*</span>
              </label>
              <SelectWrapper>
                <select
                  value={statusId}
                  onChange={(e) => {
                    setStatusId(e.target.value);
                    setErrors((prev) => ({ ...prev, statusId: "" }));
                  }}
                  className={`${selectClasses} ${errors.statusId ? "border-[#EF4444]" : ""}`}
                >
                  <option value="">Select status</option>
                  {statuses.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </SelectWrapper>
              {errors.statusId && (
                <p className="mt-1 text-[11px] text-[#EF4444]">
                  {errors.statusId}
                </p>
              )}
            </div>
          )}

          {formError && (
            <div className="rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] text-[#B91C1C]">
              {formError}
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
            onClick={() => handleSubmit()}
            disabled={submitting || !canSubmit}
            className="inline-flex h-[38px] items-center gap-2 rounded-lg bg-[#030526] px-5 text-[13px] font-medium text-white hover:bg-[#0a0f3a] disabled:opacity-50 transition-colors"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === "create"
              ? isSubtask
                ? "Add Subtask"
                : "Create Task"
              : "Save Changes"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
