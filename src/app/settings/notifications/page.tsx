"use client";

import { useState } from "react";
import PageHeader from "@/components/navigation/PageHeader";
import { usePreferences, useSavePreferences } from "@/hooks/use-preferences";

const TYPES: { type: string; label: string; detail: string }[] = [
  {
    type: "TASK_ASSIGNED",
    label: "Task assigned to me",
    detail: "When someone gives you a task.",
  },
  {
    type: "DEADLINE_REMINDER",
    label: "Deadline reminders",
    detail: "The day before your task is due, on the day, and once if it becomes overdue.",
  },
  {
    type: "MENTION",
    label: "Mentions",
    detail: "When someone @mentions you in a comment.",
  },
  {
    type: "REVIEW_REQUESTED",
    label: "Approval requests",
    detail: "When a task is waiting for your review.",
  },
  {
    type: "TASK_APPROVED",
    label: "My task approved",
    detail: "When your submitted task is approved.",
  },
  {
    type: "TASK_REJECTED",
    label: "Changes requested",
    detail: "When your task is sent back for a revision.",
  },
  {
    type: "TASK_REOPENED",
    label: "Task reopened",
    detail: "When a completed task of yours is reopened.",
  },
  {
    type: "COMMENT_ADDED",
    label: "Comments",
    detail: "New comments on tasks you are assigned, assigned to others, manage or commented on.",
  },
  {
    type: "DESIGN_DECISION",
    label: "Design decisions",
    detail: "When a design you uploaded, or one on your task, is approved or rejected.",
  },
  {
    type: "ADDED_TO_PROJECT",
    label: "Added to a project",
    detail: "When you are added to a project team.",
  },
  {
    type: "PROJECT_UPDATED",
    label: "Project updates",
    detail: "When a project you work on changes status or details.",
  },
  {
    type: "TASK_UPDATED",
    label: "Task changes",
    detail: "Status, deadline and priority changes, completion, removal and deletion of your tasks.",
  },
  {
    type: "DESIGN_COMMENT",
    label: "Design comments",
    detail: "Comments pinned on a design you uploaded or are assigned to.",
  },
  {
    type: "FILE_SHARED",
    label: "Files shared",
    detail: "When someone adds a file to your task or your project.",
  },
];

export default function NotificationSettingsPage() {
  const { data, isLoading, error } = usePreferences();
  const save = useSavePreferences();
  // The result shows beside the switch that was changed.
  const [message, setMessage] = useState<{
    ok: boolean;
    text: string;
    type: string;
  } | null>(null);

  const muted = new Set(data?.mutedNotificationTypes ?? []);

  function toggle(type: string, on: boolean) {
    const next = new Set(muted);
    if (on) next.delete(type);
    else next.add(type);
    setMessage(null);
    save.mutate(
      { mutedNotificationTypes: [...next] },
      {
        onSuccess: () => setMessage({ ok: true, text: "Saved", type }),
        onError: (err) =>
          setMessage({
            ok: false,
            text: (err as { message?: string })?.message || "Could not save",
            type,
          }),
      },
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[
          { label: "Settings", href: "/settings" },
          { label: "Notifications" },
        ]}
        title="Notification Settings"
        subtitle="Choose which in-app notifications you receive. These settings are yours only."
      />

      <div className="rounded-xl border border-[#E5E7EB] bg-white p-6">
        {isLoading ? (
          <p className="text-[13px] text-[#9CA3AF]">Loading...</p>
        ) : error ? (
          <p className="text-[13px] text-[#DC2626]">
            Your settings could not be loaded.
          </p>
        ) : (
          <ul className="divide-y divide-[#F3F4F6]">
            {TYPES.map((t) => {
              const on = !muted.has(t.type);
              return (
                <li
                  key={t.type}
                  className="flex items-center justify-between gap-4 py-3.5"
                >
                  <div>
                    <p className="text-[13px] font-medium text-[#111827]">
                      {t.label}
                    </p>
                    <p className="text-[12px] text-[#6B7280]">{t.detail}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    {message?.type === t.type && (
                      <span
                        className={`text-[12px] font-medium ${message.ok ? "text-[#047857]" : "text-[#DC2626]"}`}
                      >
                        {message.text}
                      </span>
                    )}
                    <button
                      type="button"
                      role="switch"
                      aria-checked={on}
                      aria-label={t.label}
                      disabled={save.isPending}
                      onClick={() => toggle(t.type, !on)}
                      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-60 ${
                        on ? "bg-[#5665F8]" : "bg-[#D1D5DB]"
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                          on ? "left-[22px]" : "left-0.5"
                        }`}
                      />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
