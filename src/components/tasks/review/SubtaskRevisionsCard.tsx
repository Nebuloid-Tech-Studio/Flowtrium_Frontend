"use client";

import { useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, Loader2, RotateCcw, Trash2, Upload } from "lucide-react";
import Card from "@/components/ui/Card";
import WorkflowContext from "./WorkflowContext";
import { refreshReview } from "@/hooks/use-task-review";
import { useUploadDesignVersion } from "@/hooks/use-deliverables";
import {
  listSubtaskRevisions,
  returnDeliverableToContributor,
  withdrawDeliverable,
} from "@/services/deliverable.service";
import { submitTaskForReview } from "@/services/task.service";
import type { SubtaskRevisionItem } from "@/types/deliverable";

/**
 * The rejected or sent-back designs of this task's subtasks, for this task's assignee. The server decides which designs
 * are listed and which actions each design shows; nothing here grants access. The subtask itself is not opened.
 */
export default function SubtaskRevisionsCard({ taskId }: { taskId: string }) {
  const query = useQuery({
    queryKey: ["subtask-revisions", taskId],
    queryFn: () => listSubtaskRevisions(taskId),
    staleTime: 0,
  });
  const items: SubtaskRevisionItem[] = query.data?.data ?? [];
  if (items.length === 0) return null;

  return (
    <Card className="border-[#E5E7EB] p-5">
      <h3 className="mb-4 text-[16px] font-semibold text-[#111827]">Subtask designs to revise</h3>
      <div className="mb-3"><WorkflowContext title="Corrections required" tone="revision">These designs were sent back for revision. Available actions are shown on each design.</WorkflowContext></div>
      <div className="space-y-4">
        {items.map((item) => (
          <RevisionRow key={item.design.id} taskId={taskId} item={item} />
        ))}
      </div>
    </Card>
  );
}

function RevisionRow({ taskId, item }: { taskId: string; item: SubtaskRevisionItem }) {
  const queryClient = useQueryClient();
  const fileInput = useRef<HTMLInputElement>(null);
  const upload = useUploadDesignVersion(item.subtaskId);
  const design = item.design;
  const version = design.latestVersion;
  const isDraft = version?.approvalStatus === "DRAFT";
  const feedback = version?.decisionComment ?? null;

  const refresh = () => {
    refreshReview(queryClient, item.subtaskId);
    void queryClient.invalidateQueries({ queryKey: ["subtask-revisions", taskId] });
  };

  const submit = useMutation({ mutationFn: () => submitTaskForReview(item.subtaskId), onSuccess: refresh });
  const giveBack = useMutation({
    mutationFn: () => returnDeliverableToContributor(item.subtaskId, design.id),
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: () => withdrawDeliverable(item.subtaskId, design.id),
    onSuccess: refresh,
  });

  const contributor = design.attribution?.originalContributor ?? "the original contributor";
  const busy = upload.isPending || submit.isPending || giveBack.isPending || remove.isPending;
  const error = [upload.error, submit.error, giveBack.error, remove.error].find((e) => e != null);

  return (
    <div className="rounded-lg border border-[#E5E7EB] p-3">
      <p className="text-[13px] font-medium text-[#111827]">
        {design.name} <span className="font-normal text-[#6B7280]">· subtask {item.subtaskTitle}</span>
      </p>
      <p className="mt-1 text-[11px] text-[#6B7280]">
        {design.attribution?.originalContributor ? `Originally by ${design.attribution.originalContributor}` : null}
        {design.attribution?.latestSubmittedBy ? ` · Latest submitted by ${design.attribution.latestSubmittedBy}` : null}
      </p>
      {feedback && (
        <p className="mt-2 whitespace-pre-wrap break-words text-[11px] text-[#B91C1C]">
          Reviewer feedback: {feedback}
        </p>
      )}
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        {version?.url && (
          <a
            href={version.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-7 items-center justify-center gap-1 rounded-md border border-[#D8DCE8] bg-white px-2 text-[11px] font-medium text-[#5F6799] hover:bg-gray-50"
          >
            <Download className="h-3 w-3" />
            View
          </a>
        )}
        {version?.canRevise && (
          <>
            <input
              ref={fileInput}
              type="file"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) upload.mutate({ deliverableId: design.id, file });
              }}
            />
            <button
              type="button"
              disabled={busy}
              onClick={() => fileInput.current?.click()}
              className="inline-flex h-7 items-center justify-center gap-1 rounded-md border border-[#D8DCE8] bg-white px-2 text-[11px] font-medium text-[#5F6799] hover:bg-gray-50 disabled:opacity-50"
            >
              <Upload className="h-3 w-3" />
              Upload New Version
            </button>
          </>
        )}
        {version?.canRevise && isDraft && (
          <button
            type="button"
            disabled={busy}
            onClick={() => submit.mutate()}
            className="inline-flex h-7 items-center justify-center gap-1 rounded-md bg-[#030526] px-2 text-[11px] font-medium text-white hover:bg-[#0a0f3a] disabled:opacity-50"
          >
            Submit Correction
          </button>
        )}
        {version?.canReturn && (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              if (
                window.confirm(
                  `Return this subtask to ${contributor} with the reviewer's feedback? Its earlier submissions and history are kept.`,
                )
              ) {
                giveBack.mutate();
              }
            }}
            className="inline-flex h-7 items-center justify-center gap-1 rounded-md border border-[#D8DCE8] bg-white px-2 text-[11px] font-medium text-[#5F6799] hover:bg-gray-50 disabled:opacity-50"
          >
            <RotateCcw className="h-3 w-3" />
            Return to Contributor
          </button>
        )}
        {version?.canRemove && (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              if (
                window.confirm(
                  "Remove this design from the current submission? Its previous versions, review feedback and revision history will be preserved. Linked revision subtasks are kept as they are.",
                )
              ) {
                remove.mutate();
              }
            }}
            className="inline-flex h-7 items-center justify-center gap-1 rounded-md border border-[#FECACA] bg-white px-2 text-[11px] font-medium text-[#DC2626] hover:bg-[#FEF2F2] disabled:opacity-50"
          >
            <Trash2 className="h-3 w-3" />
            Remove Design
          </button>
        )}
        {busy && <Loader2 className="h-3.5 w-3.5 animate-spin text-[#6B7280]" />}
      </div>
      {error instanceof Error && <p className="mt-2 text-[11px] text-[#DC2626]">{error.message}</p>}
    </div>
  );
}
