"use client";

import { useParams } from "next/navigation";
import ActivityTimelineCard from "@/components/tasks/review/ActivityTimelineCard";
import AssignedUserCard from "@/components/tasks/review/AssignedUserCard";
import AttachmentsCard from "@/components/tasks/review/AttachmentsCard";
import CommentsCard from "@/components/tasks/review/CommentsCard";
import DeadlineCard from "@/components/tasks/review/DeadlineCard";
import DesignPreviewCard from "@/components/tasks/review/DesignPreviewCard";
import LiveLinksCard from "@/components/tasks/review/LiveLinksCard";
import ReviewActionsCard from "@/components/tasks/review/ReviewActionsCard";
import ReviewTimeline from "@/components/tasks/review/ReviewTimeline";
import SubtasksCard from "@/components/tasks/review/SubtasksCard";
import TaskDescriptionCard from "@/components/tasks/review/TaskDescriptionCard";
import TaskReviewError from "@/components/tasks/review/TaskReviewError";
import TaskReviewHeader from "@/components/tasks/review/TaskReviewHeader";
import TaskReviewSkeleton from "@/components/tasks/review/TaskReviewSkeleton";
import TeamMembersCard from "@/components/tasks/review/TeamMembersCard";
import { useTaskReview } from "@/hooks/use-task-review";
import type { TaskAttachmentItem } from "@/types/task";

export default function TaskReviewPage() {
  const { taskId } = useParams<{ taskId: string }>();
  const { data, isLoading, error } = useTaskReview(taskId);

  if (isLoading) return <TaskReviewSkeleton />;

  if (error) {
    const errData =
      (error as { data?: unknown } | null)?.data ?? (error as Error);
    return <TaskReviewError error={errData} />;
  }

  const task = data?.data;
  if (!task) return <TaskReviewError error={{ status: 404 }} />;

  const attachments: TaskAttachmentItem[] = task.attachments || [];
  const designs = attachments.filter((a) => a.attachmentType === "DESIGN");
  const links = attachments.filter((a) => a.attachmentType === "LINK");
  const files = attachments.filter((a) => a.attachmentType === "FILE");

  return (
    <div className="space-y-6">
      <TaskReviewHeader task={task} />

      <ReviewTimeline steps={task.reviewTimeline || []} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left column */}
        <div className="space-y-6 lg:col-span-2">
          <TaskDescriptionCard task={task} />
          <SubtasksCard taskId={taskId} subtasks={task.subtasks || []} />
          <ActivityTimelineCard logs={task.activityTimeline || []} />
          <DesignPreviewCard
            attachments={designs}
            taskId={taskId}
            permissions={task.permissions}
          />
          <LiveLinksCard
            attachments={links}
            taskId={taskId}
            permissions={task.permissions}
          />
        </div>

        {/* Right column */}
        <div className="space-y-6">
          <ReviewActionsCard
            taskId={taskId}
            permissions={task.permissions}
            assigneeId={task.assigneeId}
            statusName={task.status?.name}
            isCompleted={task.status?.isCompleted === true}
            waitingFor={task.approval?.waitingFor ?? null}
          />
          <AssignedUserCard assignee={task.assignee} />
          <TeamMembersCard
            members={task.members || []}
            permissions={task.permissions}
          />
          <DeadlineCard deadline={task.deadline} />
          <AttachmentsCard
            attachments={files}
            taskId={taskId}
            permissions={task.permissions}
          />
          <CommentsCard taskId={taskId} permissions={task.permissions} />
        </div>
      </div>
    </div>
  );
}
