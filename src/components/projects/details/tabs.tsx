"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useActiveUsers } from "@/hooks/use-active-users";
import { useAddProjectMember, useRemoveProjectMember } from "@/hooks/use-project-members-actions";
import type { ProjectActivityRow, ProjectFile, ProjectMemberRow } from "@/hooks/use-project-details";
import type { ProjectDetail } from "@/types/project";
import type { TaskListItem } from "@/types/task";

export type TabKey = "overview" | "tasks" | "files" | "timeline" | "activity" | "team" | "approvals";

const STATUS_LABEL: Record<string, string> = {
  DRAFT: "Draft",
  ACTIVE: "Active",
  ON_HOLD: "On hold",
  DELAYED: "Delayed",
  COMPLETED: "Completed",
  ARCHIVED: "Archived",
};

const ACTION_LABEL: Record<string, string> = {
  CREATED: "created the task",
  UPDATED: "updated the task",
  STATUS_CHANGED: "changed the status",
  ASSIGNED: "assigned the task",
  COMMENT_ADDED: "commented",
  ATTACHMENT_UPLOADED: "uploaded a file",
  COMPLETED: "completed the task",
  DELIVERABLE_UPLOADED: "uploaded a design",
  DELIVERABLE_SUBMITTED: "submitted a design",
  DELIVERABLE_APPROVED: "approved a design",
  DELIVERABLE_REJECTED: "rejected a design",
  DELIVERABLE_CHANGES_REQUESTED: "requested design changes",
};

function fmtDate(value: string | null | undefined): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" });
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

function TaskTable({ tasks, showStatus = true }: { tasks: TaskListItem[]; showStatus?: boolean }) {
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
                <Link href={`/tasks/${t.id}`} className="font-medium text-[#5665F8] hover:underline">
                  {t.title}
                </Link>
              </td>
              <td className="px-3 py-2.5 text-[#374151]">{t.assignee?.name ?? "Unassigned"}</td>
              {showStatus && <td className="px-3 py-2.5 text-[#374151]">{t.status?.name}</td>}
              <td className="px-3 py-2.5 text-[#374151]">{fmtDate(t.deadline)}</td>
              <td className="px-3 py-2.5 text-[#374151]">{t.progress}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function OverviewTab({ project, tasks }: { project: ProjectDetail; tasks: TaskListItem[] }) {
  const done = tasks.filter((t) => t.status?.isCompleted).length;
  const managerName = (project.manager as { name?: string } | null)?.name ?? "—";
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
            <Row label="Status" value={STATUS_LABEL[project.status] ?? project.status} />
            <Row label="Priority" value={project.priority} />
            <Row label="Manager" value={managerName} />
            <Row label="Department" value={project.department?.name ?? "—"} />
            <Row label="Start" value={fmtDate(project.startDate)} />
            <Row label="Deadline" value={fmtDate(project.endDate ?? project.deadline)} />
            <Row label="Progress" value={`${project.progress}%`} />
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

export function TasksTab({ tasks, loading }: { tasks: TaskListItem[]; loading: boolean }) {
  if (loading) return <div className="h-32 animate-pulse rounded-xl bg-gray-100" />;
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

export function FilesTab({ files, loading }: { files: ProjectFile[]; loading: boolean }) {
  if (loading) return <div className="h-32 animate-pulse rounded-xl bg-gray-100" />;
  return (
    <Card title="Files">
      {files.length === 0 ? (
        <Empty text="No files uploaded to this project yet." />
      ) : (
        <ul className="divide-y divide-[#F3F4F6] text-[13px]">
          {files.map((f) => (
            <li key={`${f.source}-${f.id}`} className="flex items-center justify-between gap-4 py-2.5">
              <div className="min-w-0">
                <p className="truncate font-medium text-[#111827]">{f.originalName}</p>
                <p className="text-[12px] text-[#6B7280]">
                  {f.deliverableName ? `${f.deliverableName} · v${f.versionNumber ?? 1} · ` : ""}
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
  );
}

export function TimelineTab({ project, tasks }: { project: ProjectDetail; tasks: TaskListItem[] }) {
  const dated = tasks
    .filter((t) => t.deadline)
    .sort((a, b) => String(a.deadline).localeCompare(String(b.deadline)));
  const undated = tasks.filter((t) => !t.deadline);
  return (
    <Card title="Timeline">
      <p className="mb-4 text-[12px] text-[#6B7280]">
        Runs from {fmtDate(project.startDate)} to {fmtDate(project.endDate ?? project.deadline)}
      </p>
      {dated.length === 0 && undated.length === 0 ? (
        <Empty text="No tasks to place on the timeline yet." />
      ) : (
        <ul className="space-y-3">
          {[...dated, ...undated].map((t) => (
            <li key={t.id} className="grid grid-cols-[1fr_110px_120px] items-center gap-4 text-[13px]">
              <Link href={`/tasks/${t.id}`} className="truncate font-medium text-[#5665F8] hover:underline">
                {t.title}
              </Link>
              <span className="text-[#6B7280]">{fmtDate(t.deadline)}</span>
              <div className="flex items-center gap-2">
                <div className="h-2 flex-1 rounded-full bg-[#F3F4F6]">
                  <div className="h-2 rounded-full bg-[#5665F8]" style={{ width: `${t.progress}%` }} />
                </div>
                <span className="w-9 text-right text-[12px] text-[#6B7280]">{t.progress}%</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export function ActivityTab({ logs, loading }: { logs: ProjectActivityRow[]; loading: boolean }) {
  if (loading) return <div className="h-32 animate-pulse rounded-xl bg-gray-100" />;
  return (
    <Card title="Activity">
      {logs.length === 0 ? (
        <Empty text="No recent activity on this project." />
      ) : (
        <ul className="space-y-3 text-[13px]">
          {logs.map((log) => (
            <li key={log.id} className="flex flex-col gap-0.5 border-b border-[#F3F4F6] pb-3 last:border-0">
              <span className="text-[#111827]">
                <span className="font-medium">{log.user?.name ?? "Someone"}</span>{" "}
                {ACTION_LABEL[log.action] ?? log.action.toLowerCase()}{" "}
                <Link href={`/tasks/${log.task.id}`} className="text-[#5665F8] hover:underline">
                  {log.task.title}
                </Link>
              </span>
              <span className="text-[12px] text-[#9CA3AF]">{fmtWhen(log.createdAt)}</span>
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
  const [roleInProject, setRoleInProject] = useState<"MEMBER" | "VIEWER">("MEMBER");
  const [error, setError] = useState<string | null>(null);

  const memberIds = new Set(members.map((m) => m.userId));
  const candidates = users.filter((u) => !memberIds.has(u.id));

  function messageOf(err: unknown): string {
    return (err as { message?: string })?.message || "Something went wrong. Please try again.";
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
              <label htmlFor="team-person" className="mb-1 block text-[12px] font-medium text-[#374151]">
                Person
              </label>
              <select
                id="team-person"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                disabled={usersLoading || add.isPending}
                className="h-10 w-full rounded-lg border border-[#D9DBEA] bg-white px-3 text-[13px] outline-none focus:border-[#5665F8] disabled:opacity-50"
              >
                <option value="">{usersLoading ? "Loading people..." : "Choose a person"}</option>
                {candidates.map((u) => (
                  <option key={u.id} value={String(u.id)}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="team-role" className="mb-1 block text-[12px] font-medium text-[#374151]">
                Role on this project
              </label>
              <select
                id="team-role"
                value={roleInProject}
                onChange={(e) => setRoleInProject(e.target.value as "MEMBER" | "VIEWER")}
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
              <li key={m.userId} className="flex items-center justify-between gap-4 py-2.5">
                <div className="min-w-0">
                  <p className="font-medium text-[#111827]">{m.name ?? "Unknown"}</p>
                  <p className="truncate text-[12px] text-[#6B7280]">{m.email}</p>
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
                        remove.mutate(m.userId, { onError: (err) => setError(messageOf(err)) });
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

export function ApprovalsTab({ tasks }: { tasks: TaskListItem[] }) {
  const review = tasks.filter((t) => /review|revision/i.test(t.status?.name ?? ""));
  return (
    <Card title="Waiting for review">
      {review.length === 0 ? (
        <Empty text="Nothing is waiting for review." />
      ) : (
        <TaskTable tasks={review} />
      )}
    </Card>
  );
}
