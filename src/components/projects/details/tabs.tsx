"use client";

import { Check, Paperclip, Trash2, Upload } from "lucide-react";
import Link from "next/link";
import { type ReactNode, useRef, useState } from "react";
import { useActiveUsers } from "@/hooks/use-active-users";
import {
  useDeleteProjectAttachment,
  useProjectAttachments,
  useUploadProjectAttachment,
  type ProjectActivityRow,
  type ProjectFile,
  type ProjectMemberRow,
} from "@/hooks/use-project-details";
import {
  useAddProjectMember,
  useRemoveProjectMember,
} from "@/hooks/use-project-members-actions";
import {
  type ProjectMilestone,
  useMilestoneActions,
} from "@/hooks/use-project-milestones";
import { useTaskDecision } from "@/hooks/use-task-decision";
import { describeActivity } from "@/lib/activity-labels";
import { lifecycleProgress } from "@/lib/task-lifecycle";
import type { ProjectDetail } from "@/types/project";
import type { TaskListItem } from "@/types/task";

export type TabKey =
  | "overview"
  | "tasks"
  | "files"
  | "timeline"
  | "activity"
  | "team"
  | "approvals";

const STATUS_LABEL: Record<string, string> = {
  DRAFT: "Draft",
  ACTIVE: "Active",
  ON_HOLD: "On hold",
  DELAYED: "Delayed",
  COMPLETED: "Completed",
  ARCHIVED: "Archived",
};

function fmtDate(value: string | null | undefined): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString([], {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function fmtWhen(iso: string): string {
  return new Date(iso).toLocaleString([], {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
      <h3 className="mb-4 text-[14px] font-semibold text-[#111827]">{title}</h3>
      {children}
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="py-6 text-center text-[13px] text-[#9CA3AF]">{text}</p>;
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex justify-between gap-4 border-b border-[#F3F4F6] py-2 last:border-0">
      <dt className="text-[#6B7280]">{label}</dt>
      <dd className="text-right font-medium text-[#111827]">{value}</dd>
    </div>
  );
}

function TaskTable({
  tasks,
  showStatus = true,
}: {
  tasks: TaskListItem[];
  showStatus?: boolean;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-[13px]">
        <thead>
          <tr className="border-b border-[#E5E7EB] text-[12px] text-[#6B7280]">
            <th className="px-3 py-2.5 font-medium">Task</th>
            <th className="px-3 py-2.5 font-medium">Assignee</th>
            {showStatus && <th className="px-3 py-2.5 font-medium">Status</th>}
            <th className="px-3 py-2.5 font-medium">Deadline</th>
            <th className="px-3 py-2.5 font-medium">Progress</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((t) => (
            <tr key={t.id} className="border-b border-[#F3F4F6] last:border-0">
              <td className="px-3 py-2.5">
                <Link
                  href={`/tasks/${t.id}`}
                  className="font-medium text-[#5665F8] hover:underline"
                >
                  {t.title}
                </Link>
              </td>
              <td className="px-3 py-2.5 text-[#374151]">
                {t.assignee?.name ?? "Unassigned"}
              </td>
              {showStatus && (
                <td className="px-3 py-2.5 text-[#374151]">{t.status?.name}</td>
              )}
              <td className="px-3 py-2.5 text-[#374151]">
                {fmtDate(t.deadline)}
              </td>
              <td className="px-3 py-2.5 text-[#374151]">{lifecycleProgress(t)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function OverviewTab({
  project,
  tasks,
}: {
  project: ProjectDetail;
  tasks: TaskListItem[];
}) {
  const done = tasks.filter((t) => t.status?.isCompleted).length;
  // Same measure as the Projects list, Dashboard and Reports (the server's task-progress
  // service): the share of finished work, where a task with subtasks counts through its
  // subtasks and a task without them counts once.
  const topLevel = tasks.filter((t) => !t.parentTaskId);
  let unitsTotal = 0;
  let unitsDone = 0;
  for (const t of topLevel) {
    const subtasks = tasks.filter((s) => s.parentTaskId === t.id);
    if (subtasks.length > 0) {
      unitsTotal += subtasks.length;
      unitsDone += subtasks.filter((s) => s.status?.isCompleted).length;
    } else {
      unitsTotal += 1;
      if (t.status?.isCompleted || (t.progress ?? 0) >= 100) unitsDone += 1;
    }
  }
  // The server sends the figure the Projects list uses; this local count is only a fallback.
  const progress =
    typeof project.progress === "number"
      ? project.progress
      : unitsTotal
        ? Math.round((unitsDone / unitsTotal) * 100)
        : 0;
  const due = (project.deadline ?? project.endDate)?.slice(0, 10) ?? null;
  const pastDue =
    !!due &&
    !["COMPLETED", "ARCHIVED"].includes(project.status) &&
    due < new Date().toLocaleDateString("en-CA");
  const managerName =
    (project.manager as { name?: string } | null)?.name ?? "—";
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_320px]">
      <Card title="About">
        <p className="text-[13px] leading-relaxed text-[#374151]">
          {project.description || "No description yet."}
        </p>
      </Card>
      <div className="space-y-4">
        <Card title="Details">
          <dl className="text-[13px]">
            <Row
              label="Status"
              value={
                <>
                  {STATUS_LABEL[project.status] ?? project.status}
                  {pastDue && (
                    <span className="ml-2 rounded-full bg-[#FEF2F2] px-2 py-0.5 text-[11px] font-medium text-[#DC2626]">
                      Past deadline
                    </span>
                  )}
                </>
              }
            />
            <Row label="Priority" value={project.priority} />
            <Row label="Manager" value={managerName} />
            <Row label="Department" value={project.department?.name ?? "—"} />
            <Row label="Start" value={fmtDate(project.startDate)} />
            <Row label="Deadline" value={fmtDate(project.deadline ?? project.endDate)} />
            <Row label="Progress" value={`${progress}%`} />
          </dl>
        </Card>
        <Card title="Tasks">
          <p className="text-[13px] text-[#374151]">
            {done} of {tasks.length} done
          </p>
        </Card>
      </div>
    </div>
  );
}

export function TasksTab({
  tasks,
  loading,
}: {
  tasks: TaskListItem[];
  loading: boolean;
}) {
  if (loading)
    return <div className="h-32 animate-pulse rounded-xl bg-gray-100" />;
  if (tasks.length === 0) {
    return (
      <Card title="Tasks">
        <Empty text="No tasks in this project yet." />
      </Card>
    );
  }
  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-white p-2">
      <TaskTable tasks={tasks} />
    </div>
  );
}

export function FilesTab({
  projectId,
  files,
  loading,
  canUpload,
}: {
  projectId: string;
  files: ProjectFile[];
  loading: boolean;
  canUpload: boolean;
}) {
  const attachments = useProjectAttachments(projectId);
  const upload = useUploadProjectAttachment(projectId);
  const remove = useDeleteProjectAttachment(projectId);
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  function pickFile(list: FileList | null) {
    const file = list?.[0];
    if (!file) return;
    setError(null);
    upload.mutate(file, {
      onError: (err: any) =>
        setError(err?.message || "Could not upload the file."),
    });
    if (inputRef.current) inputRef.current.value = "";
  }

  const isLoading = loading || attachments.isLoading;

  return (
    <div className="space-y-4">
      {canUpload && (
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={upload.isPending}
            className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-[#D8DCE8] py-4 text-[13px] text-[#6B7280] transition-colors hover:border-[#5665F8] hover:text-[#5665F8] disabled:opacity-60"
          >
            <Upload className="h-4 w-4" />
            {upload.isPending ? "Uploading…" : "Click to upload a file to this project"}
          </button>
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            onChange={(e) => pickFile(e.target.files)}
          />
          {error && <p className="mt-2 text-[12px] text-[#EF4444]">{error}</p>}
        </div>
      )}

      <Card title="Files">
        {isLoading ? (
          <div className="h-16 animate-pulse rounded-lg bg-gray-100" />
        ) : files.length === 0 && (attachments.data ?? []).length === 0 ? (
          <Empty text="No files uploaded to this project yet." />
        ) : (
          <ul className="divide-y divide-[#F3F4F6] text-[13px]">
            {(attachments.data ?? []).map((a) => (
              <li
                key={`project-${a.id}`}
                className="flex items-center justify-between gap-4 py-2.5"
              >
                <a
                  href={a.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-w-0 items-center gap-2"
                >
                  <Paperclip className="h-4 w-4 shrink-0 text-[#9CA3AF]" />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#111827]">
                      {a.originalName}
                    </p>
                    <p className="text-[12px] text-[#6B7280]">
                      {a.uploader?.name ?? "Unknown"} · {fmtDate(a.createdAt)}
                    </p>
                  </div>
                </a>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="text-[11px] text-[#9CA3AF]">Project file</span>
                  {canUpload && (
                    <button
                      type="button"
                      onClick={() => remove.mutate(a.id)}
                      aria-label="Delete file"
                      className="text-[#9CA3AF] hover:text-[#EF4444]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </li>
            ))}
            {files.map((f) => (
              <li
                key={`${f.source}-${f.id}`}
                className="flex items-center justify-between gap-4 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-[#111827]">
                    {f.originalName}
                  </p>
                  <p className="text-[12px] text-[#6B7280]">
                    {f.deliverableName
                      ? `${f.deliverableName} · v${f.versionNumber ?? 1} · `
                      : ""}
                    {f.uploader?.name ?? "Unknown"} · {fmtDate(f.createdAt)}
                  </p>
                </div>
                <span className="shrink-0 text-[11px] text-[#9CA3AF]">
                  {f.source === "deliverable_version" ? "Design" : "Attachment"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

export function TimelineTab({
  projectId,
  project,
  tasks,
  milestones,
  canManage,
}: {
  projectId: string;
  project: ProjectDetail;
  tasks: TaskListItem[];
  milestones: ProjectMilestone[];
  canManage: boolean;
}) {
  const actions = useMilestoneActions(projectId);
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const today = new Date().toISOString().slice(0, 10);

  function messageOf(err: unknown): string {
    return (
      (err as { message?: string })?.message ||
      "Something went wrong. Please try again."
    );
  }

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !dueDate) return;
    setError(null);
    actions.create.mutate(
      { title: title.trim(), dueDate },
      {
        onSuccess: () => {
          setTitle("");
          setDueDate("");
        },
        onError: (err) => setError(messageOf(err)),
      },
    );
  }

  const dated = tasks
    .filter((t) => t.deadline)
    .sort((a, b) => String(a.deadline).localeCompare(String(b.deadline)));
  const undated = tasks.filter((t) => !t.deadline);

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] font-medium text-[#DC2626]">
          {error}
        </div>
      )}

      <Card title="Milestones">
        {canManage && (
          <form
            onSubmit={handleAdd}
            className="mb-4 flex flex-wrap items-end gap-3"
          >
            <div className="min-w-[220px] flex-1">
              <label
                htmlFor="milestone-title"
                className="mb-1 block text-[12px] font-medium text-[#374151]"
              >
                Milestone
              </label>
              <input
                id="milestone-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={255}
                placeholder="e.g. Design approved"
                className="h-10 w-full rounded-lg border border-[#D9DBEA] px-3 text-[13px] outline-none focus:border-[#5665F8]"
              />
            </div>
            <div>
              <label
                htmlFor="milestone-date"
                className="mb-1 block text-[12px] font-medium text-[#374151]"
              >
                Due date
              </label>
              <input
                id="milestone-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="h-10 rounded-lg border border-[#D9DBEA] px-3 text-[13px] outline-none focus:border-[#5665F8]"
              />
            </div>
            <button
              type="submit"
              disabled={!title.trim() || !dueDate || actions.create.isPending}
              className="inline-flex h-10 items-center rounded-lg bg-[#030526] px-5 text-[13px] font-medium text-white hover:bg-[#0a0f3a] disabled:opacity-50"
            >
              {actions.create.isPending ? "Adding..." : "Add milestone"}
            </button>
          </form>
        )}

        {milestones.length === 0 ? (
          <Empty text="No milestones yet." />
        ) : (
          <ul className="divide-y divide-[#F3F4F6] text-[13px]">
            {milestones.map((m) => {
              const done = m.completedAt !== null;
              const overdue = !done && m.dueDate < today;
              return (
                <li key={m.id} className="flex items-center gap-3 py-2.5">
                  <button
                    type="button"
                    disabled={!canManage || actions.update.isPending}
                    onClick={() =>
                      actions.update.mutate(
                        { id: m.id, data: { completed: !done } },
                        { onError: (err) => setError(messageOf(err)) },
                      )
                    }
                    aria-label={done ? "Mark as not done" : "Mark as done"}
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded border border-[#D9DBEA] bg-white disabled:cursor-default"
                  >
                    {done && <Check className="h-3.5 w-3.5 text-[#10B981]" />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`font-medium ${done ? "text-[#9CA3AF] line-through" : "text-[#111827]"}`}
                    >
                      {m.title}
                    </p>
                    {m.description && (
                      <p className="truncate text-[12px] text-[#6B7280]">
                        {m.description}
                      </p>
                    )}
                  </div>
                  <span className="text-[12px] text-[#6B7280]">
                    {fmtDate(m.dueDate)}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                      done
                        ? "bg-[#ECFDF5] text-[#047857]"
                        : overdue
                          ? "bg-[#FEF2F2] text-[#DC2626]"
                          : "bg-[#EEF2FF] text-[#4F46E5]"
                    }`}
                  >
                    {done ? "Done" : overdue ? "Overdue" : "Upcoming"}
                  </span>
                  {canManage && (
                    <button
                      type="button"
                      disabled={actions.remove.isPending}
                      onClick={() => {
                        if (
                          window.confirm(`Remove the milestone "${m.title}"?`)
                        ) {
                          actions.remove.mutate(m.id, {
                            onError: (err) => setError(messageOf(err)),
                          });
                        }
                      }}
                      aria-label="Remove milestone"
                      className="text-[#9CA3AF] hover:text-[#DC2626] disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <Card title="Task timeline">
        <p className="mb-4 text-[12px] text-[#6B7280]">
          Runs from {fmtDate(project.startDate)} to{" "}
          {fmtDate(project.endDate ?? project.deadline)}
        </p>
        {dated.length === 0 && undated.length === 0 ? (
          <Empty text="No tasks to place on the timeline yet." />
        ) : (
          <ul className="space-y-3">
            {[...dated, ...undated].map((t) => (
              <li
                key={t.id}
                className="grid grid-cols-[1fr_110px_120px] items-center gap-4 text-[13px]"
              >
                <Link
                  href={`/tasks/${t.id}`}
                  className="truncate font-medium text-[#5665F8] hover:underline"
                >
                  {t.title}
                </Link>
                <span className="text-[#6B7280]">{fmtDate(t.deadline)}</span>
                <div className="flex items-center gap-2">
                  <div className="h-2 flex-1 rounded-full bg-[#F3F4F6]">
                    <div
                      className="h-2 rounded-full bg-[#5665F8]"
                      style={{ width: `${lifecycleProgress(t)}%` }}
                    />
                  </div>
                  <span className="w-9 text-right text-[12px] text-[#6B7280]">
                    {lifecycleProgress(t)}%
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

export function ActivityTab({
  logs,
  loading,
}: {
  logs: ProjectActivityRow[];
  loading: boolean;
}) {
  if (loading)
    return <div className="h-32 animate-pulse rounded-xl bg-gray-100" />;
  return (
    <Card title="Activity">
      {logs.length === 0 ? (
        <Empty text="No recent activity on this project." />
      ) : (
        <ul className="space-y-3 text-[13px]">
          {logs.map((log) => (
            <li
              key={log.id}
              className="flex flex-col gap-0.5 border-b border-[#F3F4F6] pb-3 last:border-0"
            >
              <span className="text-[#111827]">
                <span className="font-medium">
                  {log.user?.name ?? "Someone"}
                </span>
                : {describeActivity(log)}
                {log.task && (
                  <>
                    {" · "}
                    <Link
                      href={`/tasks/${log.task.id}`}
                      className="text-[#5665F8] hover:underline"
                    >
                      {log.task.title}
                    </Link>
                  </>
                )}
              </span>
              <span className="text-[12px] text-[#9CA3AF]">
                {fmtWhen(log.createdAt)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export function TeamTab({
  projectId,
  members,
  loading,
  canManage,
}: {
  projectId: string;
  members: ProjectMemberRow[];
  loading: boolean;
  canManage: boolean;
}) {
  const { users, loading: usersLoading } = useActiveUsers();
  const add = useAddProjectMember(projectId);
  const remove = useRemoveProjectMember(projectId);
  const [userId, setUserId] = useState("");
  const [roleInProject, setRoleInProject] = useState<"MEMBER" | "VIEWER">(
    "MEMBER",
  );
  const [error, setError] = useState<string | null>(null);

  const memberIds = new Set(members.map((m) => m.userId));
  const candidates = users.filter((u) => !memberIds.has(u.id));
  // Never an empty row: fall back to first and last name, then email.
  const labelOf = (u: (typeof users)[number]) => {
    const name =
      u.name?.trim() ||
      [u.firstName, u.lastName].filter(Boolean).join(" ").trim() ||
      u.email ||
      `Person #${u.id}`;
    const role = u.designation || u.role?.name;
    return role ? `${name} (${role})` : name;
  };

  function messageOf(err: unknown): string {
    return (
      (err as { message?: string })?.message ||
      "Something went wrong. Please try again."
    );
  }

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!userId) return;
    setError(null);
    add.mutate(
      { userId: Number(userId), roleInProject },
      {
        onSuccess: () => setUserId(""),
        onError: (err) => setError(messageOf(err)),
      },
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] font-medium text-[#DC2626]">
          {error}
        </div>
      )}

      {canManage && (
        <Card title="Add a member">
          <form onSubmit={handleAdd} className="flex flex-wrap items-end gap-3">
            <div className="min-w-[220px] flex-1">
              <label
                htmlFor="team-person"
                className="mb-1 block text-[12px] font-medium text-[#374151]"
              >
                Person
              </label>
              <select
                id="team-person"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                disabled={usersLoading || add.isPending}
                className="h-10 w-full rounded-lg border border-[#D9DBEA] bg-white px-3 text-[13px] outline-none focus:border-[#5665F8] disabled:opacity-50"
              >
                <option value="">
                  {usersLoading
                    ? "Loading people..."
                    : candidates.length === 0
                      ? "Everyone is already on this project"
                      : "Choose a person"}
                </option>
                {candidates.map((u) => (
                  <option
                    key={u.id}
                    value={String(u.id)}
                    className="text-[#111827]"
                  >
                    {labelOf(u)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="team-role"
                className="mb-1 block text-[12px] font-medium text-[#374151]"
              >
                Role on this project
              </label>
              <select
                id="team-role"
                value={roleInProject}
                onChange={(e) =>
                  setRoleInProject(e.target.value as "MEMBER" | "VIEWER")
                }
                disabled={add.isPending}
                className="h-10 rounded-lg border border-[#D9DBEA] bg-white px-3 text-[13px] outline-none focus:border-[#5665F8] disabled:opacity-50"
              >
                <option value="MEMBER">Member</option>
                <option value="VIEWER">Viewer</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={!userId || add.isPending}
              className="inline-flex h-10 items-center rounded-lg bg-[#030526] px-5 text-[13px] font-medium text-white hover:bg-[#0a0f3a] disabled:opacity-50"
            >
              {add.isPending ? "Adding..." : "Add"}
            </button>
          </form>
        </Card>
      )}

      <Card title="Team">
        {loading ? (
          <div className="h-24 animate-pulse rounded-lg bg-gray-100" />
        ) : members.length === 0 ? (
          <Empty text="No one has been added to this project yet." />
        ) : (
          <ul className="divide-y divide-[#F3F4F6] text-[13px]">
            {members.map((m) => (
              <li
                key={m.userId}
                className="flex items-center justify-between gap-4 py-2.5"
              >
                <div className="min-w-0">
                  <p className="font-medium text-[#111827]">
                    {m.name ?? "Unknown"}
                  </p>
                  <p className="truncate text-[12px] text-[#6B7280]">
                    {m.email}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="rounded-full bg-[#EEF2FF] px-2.5 py-1 text-[11px] font-medium text-[#4F46E5]">
                    {m.roleInProject ?? "Member"}
                  </span>
                  {canManage && (
                    <button
                      type="button"
                      disabled={remove.isPending}
                      onClick={() => {
                        setError(null);
                        remove.mutate(m.userId, {
                          onError: (err) => setError(messageOf(err)),
                        });
                      }}
                      className="text-[12px] font-medium text-[#DC2626] hover:underline disabled:opacity-50"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

export function ApprovalsTab({
  projectId,
  tasks,
  canDecide,
  viewerId,
}: {
  projectId: string;
  tasks: TaskListItem[];
  canDecide: boolean;
  viewerId: number | null;
}) {
  const { approve, requestRevision } = useTaskDecision(projectId);
  const [revisingId, setRevisingId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const waiting = tasks.filter((t) => /review/i.test(t.status?.name ?? ""));
  const sentBack = tasks.filter((t) => /revision/i.test(t.status?.name ?? ""));
  const busy = approve.isPending || requestRevision.isPending;

  function messageOf(err: unknown): string {
    return (
      (err as { message?: string })?.message ||
      "Something went wrong. Please try again."
    );
  }

  function doApprove(task: TaskListItem) {
    setError(null);
    setNotice(null);
    approve.mutate(task.id, {
      onSuccess: () => setNotice(`"${task.title}" was approved.`),
      onError: (err) => setError(messageOf(err)),
    });
  }

  function doRevision(task: TaskListItem) {
    if (!reason.trim()) return;
    setError(null);
    setNotice(null);
    requestRevision.mutate(
      { taskId: task.id, reason: reason.trim() },
      {
        onSuccess: () => {
          setNotice(`"${task.title}" was sent back for a revision.`);
          setRevisingId(null);
          setReason("");
        },
        onError: (err) => setError(messageOf(err)),
      },
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] font-medium text-[#DC2626]">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3 text-[13px] font-medium text-[#047857]">
          {notice}
        </div>
      )}

      <Card title="Waiting for review">
        {waiting.length === 0 ? (
          <Empty text="Nothing is waiting for review." />
        ) : (
          <ul className="divide-y divide-[#F3F4F6] text-[13px]">
            {waiting.map((t) => {
              const ownWork = viewerId !== null && t.assignee?.id === viewerId;
              const canAct = canDecide && !ownWork;
              return (
                <li key={t.id} className="py-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/tasks/${t.id}`}
                        className="font-medium text-[#5665F8] hover:underline"
                      >
                        {t.title}
                      </Link>
                      <p className="text-[12px] text-[#6B7280]">
                        {t.assignee?.name ?? "Unassigned"} · due{" "}
                        {fmtDate(t.deadline)}
                      </p>
                    </div>
                    {canAct ? (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => doApprove(t)}
                          className="inline-flex h-8 items-center rounded-lg bg-[#10B981] px-3 text-[12px] font-medium text-white hover:bg-[#059669] disabled:opacity-50"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            setRevisingId(revisingId === t.id ? null : t.id);
                            setReason("");
                          }}
                          className="inline-flex h-8 items-center rounded-lg border border-[#FECACA] bg-white px-3 text-[12px] font-medium text-[#DC2626] hover:bg-[#FEF2F2] disabled:opacity-50"
                        >
                          Ask for revision
                        </button>
                      </div>
                    ) : (
                      <span className="text-[12px] text-[#9CA3AF]">
                        {ownWork ? "Your own task" : "Waiting for the manager"}
                      </span>
                    )}
                  </div>
                  {revisingId === t.id && (
                    <div className="mt-3 flex flex-wrap items-end gap-2">
                      <label htmlFor={`reason-${t.id}`} className="sr-only">
                        What needs to change
                      </label>
                      <textarea
                        id={`reason-${t.id}`}
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        maxLength={2000}
                        rows={2}
                        placeholder="What needs to change? The assignee sees this as a comment."
                        className="min-w-[260px] flex-1 rounded-lg border border-[#D9DBEA] px-3 py-2 text-[13px] outline-none focus:border-[#5665F8]"
                      />
                      <button
                        type="button"
                        disabled={!reason.trim() || busy}
                        onClick={() => doRevision(t)}
                        className="inline-flex h-9 items-center rounded-lg bg-[#030526] px-4 text-[12px] font-medium text-white hover:bg-[#0a0f3a] disabled:opacity-50"
                      >
                        {requestRevision.isPending ? "Sending..." : "Send back"}
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <Card title="Sent back for revision">
        {sentBack.length === 0 ? (
          <Empty text="No tasks are waiting for changes." />
        ) : (
          <TaskTable tasks={sentBack} />
        )}
      </Card>
    </div>
  );
}
