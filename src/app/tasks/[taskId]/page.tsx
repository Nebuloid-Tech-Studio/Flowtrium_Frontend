"use client";

import { useParams } from "next/navigation";
import ActivityTimelineCard from "@/components/tasks/review/ActivityTimelineCard";
import AssignedUserCard from "@/components/tasks/review/AssignedUserCard";
import AttachmentsCard from "@/components/tasks/review/AttachmentsCard";
import CommentsCard from "@/components/tasks/review/CommentsCard";
import DeadlineCard from "@/components/tasks/review/DeadlineCard";
import DesignPreviewCard from "@/components/tasks/review/DesignPreviewCard";
import SubtaskRevisionsCard from "@/components/tasks/review/SubtaskRevisionsCard";
import LiveLinksCard from "@/components/tasks/review/LiveLinksCard";
import ReviewActionsCard from "@/components/tasks/review/ReviewActionsCard";
import ReviewTimeline from "@/components/tasks/review/ReviewTimeline";
import SubtasksCard from "@/components/tasks/review/SubtasksCard";
import TaskDescriptionCard from "@/components/tasks/review/TaskDescriptionCard";
import TaskProgressCard from "@/components/tasks/review/TaskProgressCard";
import TaskReviewError from "@/components/tasks/review/TaskReviewError";
import TaskReviewHeader from "@/components/tasks/review/TaskReviewHeader";
import TaskReviewSkeleton from "@/components/tasks/review/TaskReviewSkeleton";
import WorkHistoryCard, { ContributionsOrError } from "@/components/tasks/review/WorkHistoryCard";
import { useTaskReview } from "@/hooks/use-task-review";
import type { TaskAttachmentItem } from "@/types/task";

export default function TaskReviewPage() {
  const { taskId } = useParams<{ taskId: string }>();
  const { data, isLoading, error } = useTaskReview(taskId);

  if (isLoading) return <TaskReviewSkeleton />;

  if (error) {
    const errData =
      (error as { data?: unknown } | null)?.data ?? (error as Error);
    return (
      <ContributionsOrError
        taskId={taskId}
        error={errData as { status?: number; message?: string } | null}
      />
    );
  }

  const task = data?.data;
  if (!task) return <TaskReviewError error={{ status: 404 }} />;

  const attachments: TaskAttachmentItem[] = task.attachments || [];
  const links = attachments.filter((a) => a.attachmentType === "LINK");
  const files = attachments.filter((a) => a.attachmentType === "FILE");

  return (
    <div className="workflow-content space-y-5">
      <TaskReviewHeader task={task} />

      <ReviewTimeline
        steps={task.reviewTimeline || []}
        status={task.status}
        assignee={task.assignee}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Left column */}
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <TaskDescriptionCard task={task} />
          <DesignPreviewCard
            taskId={taskId}
            permissions={task.permissions}
            assigneeId={task.assigneeId}
            underReview={(task.status?.name ?? "").toLowerCase() === "under review"}
            decisionContext={{
              isSubtask: false,
              taskCompleted: task.status?.isCompleted === true,
            }}
          />
          <SubtaskRevisionsCard taskId={taskId} />
          <WorkHistoryCard taskId={taskId} />
          <LiveLinksCard
            attachments={links}
            taskId={taskId}
            permissions={task.permissions}
          />
          <SubtasksCard
            taskId={taskId}
            parentProjectId={task.projectId}
            parentProjectName={task.project?.name ?? ""}
            parentDeadline={task.deadline ?? null}
            permissions={task.permissions}
          />
        </div>

        {/* Right column */}
        <div className="min-w-0 space-y-5">
          <ReviewActionsCard
            taskId={taskId}
            taskTitle={task.title}
            assigneeName={task.assignee?.name ?? null}
            permissions={task.permissions}
            assigneeId={task.assigneeId}
            statusName={task.status?.name}
            isCompleted={task.status?.isCompleted === true}
            waitingFor={task.approval?.waitingFor ?? null}
            designGate={task.designGate ?? null}
          />
          <TaskProgressCard
            taskId={taskId}
            status={task.status}
            assignee={task.assignee}
            canStartWork={task.permissions?.canStartWork === true}
            reviewTimeline={task.reviewTimeline || []}
          />
          <AssignedUserCard assignee={task.assignee} />
          <DeadlineCard
            deadline={task.deadline}
            isCompleted={task.status?.isCompleted === true}
          />
          <AttachmentsCard
            attachments={files}
            taskId={taskId}
            permissions={task.permissions}
          />
          <CommentsCard taskId={taskId} permissions={task.permissions} />
          <ActivityTimelineCard logs={task.activityTimeline || []} />
        </div>
      </div>
    </div>
  );
}
