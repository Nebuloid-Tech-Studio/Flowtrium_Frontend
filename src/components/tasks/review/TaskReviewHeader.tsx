"use client";

import { Calendar } from "lucide-react";
import PageHeader from "@/components/navigation/PageHeader";
import Badge from "@/components/ui/Badge";
import { displayStatus, REVISION_LABEL } from "@/lib/task-lifecycle";
import type { TaskReviewDetail } from "@/types/task";

function priorityVariant(p: string): "high" | "medium" | "low" | "danger" {
  if (p === "HIGH" || p === "URGENT") return "high";
  if (p === "MEDIUM") return "medium";
  return "low";
}

function formatDate(d: string | null): string {
  if (!d) return "";
  return new Date(d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function TaskReviewHeader({
  task,
  kind = "task",
  parentTask,
}: {
  task: TaskReviewDetail;
  kind?: "task" | "subtask";
  parentTask?: { id: string; title: string } | null;
}) {
  const isSubtask = kind === "subtask";

  const breadcrumbs = [
    { label: "Tasks", href: "/tasks" },
    ...(isSubtask && parentTask
      ? [
          {
            label: parentTask.title,
            href: `/tasks/${parentTask.id}`,
          },
        ]
      : []),
    { label: isSubtask ? "Subtask Review" : "Task Review" },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        breadcrumbs={breadcrumbs}
        title={task.title}
        subtitle={`Details, progress, files and review for this task | ${task.assignee ? `Responsible: ${task.assignee.name}` : "No assignee"}`}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={displayStatus(task)?.name === REVISION_LABEL ? "medium" : task.status?.isCompleted ? "success" : "info"}>
          {displayStatus(task)?.name || "Unknown"}
        </Badge>
        <Badge variant={priorityVariant(task.priority)}>
          {task.priority} Priority
        </Badge>
        {task.deadline && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3B82F61A] px-2.5 py-0.5 text-[10px] font-medium text-[#3B82F6]">
            <Calendar className="h-3 w-3" />
            Due {formatDate(task.deadline)}
          </span>
        )}
      </div>
    </div>
  );
}
