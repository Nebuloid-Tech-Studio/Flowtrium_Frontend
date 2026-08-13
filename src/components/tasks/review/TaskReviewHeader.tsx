"use client";

import { ArrowLeft, Calendar } from "lucide-react";
import { useRouter } from "next/navigation";
import Badge from "@/components/ui/Badge";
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
  const router = useRouter();
  const isSubtask = kind === "subtask";

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm text-[#5F6799]">
            <button
              type="button"
              onClick={() => router.push("/tasks")}
              className="flex items-center gap-1 hover:text-[#030526] transition-colors"
            >
              {isSubtask ? "Tasks" : "Task"}
            </button>
            {isSubtask && parentTask && (
              <>
                <span>/</span>
                <button
                  type="button"
                  onClick={() => router.push(`/tasks/${parentTask.id}`)}
                  className="flex max-w-[220px] items-center gap-1 truncate hover:text-[#030526] transition-colors"
                  title={parentTask.title}
                >
                  {parentTask.title}
                </button>
              </>
            )}
            <span>/</span>
            <span className="text-[#030526] font-medium">
              {isSubtask ? "Subtask Review" : "Task Review"}
            </span>
          </div>
          <h1 className="text-2xl font-semibold text-[#080D69]">
            {task.title}
          </h1>
          <p className="text-sm text-[#5F6799]">
            Plan, assign, track, and manage all project tasks from one place
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="success">{task.status?.name || "Unknown"}</Badge>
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
