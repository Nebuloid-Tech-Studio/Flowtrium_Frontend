"use client";

import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
  XCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { refreshReview } from "@/hooks/use-task-review";
import { submitTaskForReview } from "@/services/task.service";
import {
  deleteEmptyDeliverable,
  returnDeliverableToContributor,
  withdrawDeliverable,
} from "@/services/deliverable.service";
import DesignRevisionActions from "@/components/approvals/DesignRevisionActions";
import BlobImage from "@/components/ui/BlobImage";
import Card from "@/components/ui/Card";
import WorkflowContext from "./WorkflowContext";
import { useDialogFocus } from "@/hooks/use-dialog-focus";
import {
  designFeedback,
  expiredFileNotice,
  groupDesignsBySection,
  reviewActionLabel,
  showsReviewAction,
  type DesignSectionKey,
} from "@/lib/design-sections";
import { versionLabel } from "@/lib/work-history";
import { BASE_URL, decodeAccessToken, getAccessToken } from "@/lib/utils";
import {
  useCreateDesignDeliverable,
  useDesignDeliverables,
  useIntegrateDesign,
  useRemoveDraft,
  useUploadDesignVersion,
} from "@/hooks/use-deliverables";
import type {
  DeliverableApprovalState,
  DeliverableListItem,
} from "@/types/deliverable";
import type { TaskReviewPermissions } from "@/types/task";

function getErrorMessage(err: unknown): string {
  const e = err as { message?: string; errors?: string[] } | null;
  return (
    e?.message || e?.errors?.[0] || "Something went wrong. Please try again."
  );
}

function formatDate(d: string | null | undefined): string {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const STATUS_CONFIG: Record<
  DeliverableApprovalState,
  { label: string; color: string; bg: string }
> = {
  DRAFT: { label: "Draft · Not submitted", color: "#4B5563", bg: "#6B72801A" },
  PENDING_APPROVAL: { label: "Pending Review", color: "#F59E0B", bg: "#F59E0B1A" },
  CHANGES_REQUESTED: { label: "Revision Required", color: "#DC2626", bg: "#DC26261A" },
  APPROVED: { label: "Approved", color: "#22C55E", bg: "#22C55E1A" },
  REJECTED: { label: "Rejected", color: "#EF4444", bg: "#EF44441A" },
};

const SECTION_STYLE: Record<DesignSectionKey, { box: string; dot: string }> = {
  historical: { box: "border-[#D9DBEA] bg-[#F7F8FC]", dot: "bg-[#6B7280]" },
  pending: { box: "border-[#C7CCFB] bg-[#F7F8FF]", dot: "bg-[#5665F8]" },
  approved: { box: "border-[#BBE8CB] bg-[#F5FCF7]", dot: "bg-[#22C55E]" },
  changes: { box: "border-[#F8C4C4] bg-[#FFF7F7]", dot: "bg-[#DC2626]" },
  rejected: { box: "border-[#F8C4C4] bg-[#FFF7F7]", dot: "bg-[#EF4444]" },
  drafts: { box: "border-dashed border-[#C9CDD8] bg-[#FAFBFC]", dot: "bg-[#9CA3AF]" },
  other: { box: "border-[#E5E7EB] bg-[#FAFBFC]", dot: "bg-[#6B7280]" },
  removed: { box: "border-[#E5E7EB] bg-[#F9FAFB]", dot: "bg-[#D1D5DB]" },
};

function isApiUrl(url: string): boolean {
  return url.startsWith("/api/") || url.startsWith(BASE_URL);
}

async function authenticatedDownload(url: string, filename: string) {
  const absoluteUrl = url.startsWith("http")
    ? url
    : `${window.location.origin}${url}`;
  const res = await fetch(absoluteUrl, {
    headers: { Authorization: `Bearer ${getAccessToken()}` },
  });
  if (!res.ok) throw new Error(`Download failed: ${res.status}`);
  const blob = await res.blob();
  const objectUrl = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = objectUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(objectUrl);
}

function StatusChip({ status }: { status: DeliverableApprovalState | null }) {
  if (!status) return null;
  const c = STATUS_CONFIG[status];
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium"
      style={{ backgroundColor: c.bg, color: c.color }}
    >
      {status === "APPROVED" && <CheckCircle2 className="h-2.5 w-2.5" />}
      {status === "REJECTED" && <XCircle className="h-2.5 w-2.5" />}
      {c.label}
    </span>
  );
}

// Outside a review round the current assignee may prepare a new version of any active design on this task, whatever its
// previous approval outcome: reopened work is not blocked waiting for a rejection or revision request that may never
// come. It stays a private draft until the task is submitted; during a round the server refuses uploads, so nothing is
// offered then. A design integrated from a subtask is corrected there, except by the main task's own current assignee,
// who answers for its final delivery and may correct it directly here instead.
function canUploadVersion(d: DeliverableListItem, isAssignee: boolean): boolean {
  if (d.withdrawn) return false;
  if (d.fromSubtask) return isAssignee;
  return true;
}

type ModalTarget =
  | { mode: "create" }
  | { mode: "version"; deliverable: DeliverableListItem };

/** What a design's decision actions need from its task. The server flags still decide which actions show. */
export interface DesignDecisionContext {
  /** The card's task is a subtask: its design carries the subtask's assignee as context. */
  isSubtask?: boolean;
  /** The subtask's current assignee (context only; attribution comes from the submission records). */
  assigneeName?: string | null;
  taskCompleted: boolean;
}

export default function DesignPreviewCard({
  taskId,
  permissions,
  assigneeId,
  underReview,
  parentTaskId = null,
  canIntegrate = false,
  decisionContext = null,
}: {
  taskId: string;
  permissions: TaskReviewPermissions;
  assigneeId: number | null;
  /** Designs are frozen while the task is in review. */
  underReview: boolean;
  /** Set on a subtask: its approved designs can be copied into this parent task. */
  parentTaskId?: string | null;
  canIntegrate?: boolean;
  /** When given, each design shows Request Revision and Change Decision, with any earlier revision subtasks. */
  decisionContext?: DesignDecisionContext | null;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: deliverables, isLoading, error } = useDesignDeliverables(taskId);
  const createMutation = useCreateDesignDeliverable(taskId);
  const uploadMutation = useUploadDesignVersion(taskId);
  const integrateMutation = useIntegrateDesign(taskId, parentTaskId);
  const removeDraftMutation = useRemoveDraft(taskId);
  // Resolve a required design that was never submitted: remove an empty one, or submit the assignee's draft in review.
  const deleteEmptyMutation = useMutation({
    mutationFn: (deliverableId: string) => deleteEmptyDeliverable(taskId, deliverableId),
    onSuccess: () => refreshReview(queryClient, taskId),
  });
  const [showRemoved, setShowRemoved] = useState(false);
  const returnMutation = useMutation({
    mutationFn: (deliverableId: string) => returnDeliverableToContributor(taskId, deliverableId),
    onSuccess: () => refreshReview(queryClient, taskId),
  });
  const submitCorrectionMutation = useMutation({
    mutationFn: () => submitTaskForReview(taskId),
    onSuccess: () => refreshReview(queryClient, taskId),
  });
  const withdrawMutation = useMutation({
    mutationFn: (deliverableId: string) => withdrawDeliverable(taskId, deliverableId),
    // The same refresh as a review decision: the design list, the task, obligations, sidebar and dashboard counts.
    onSuccess: () => refreshReview(queryClient, taskId),
  });
  const currentUserId = decodeAccessToken()?.userId;
  const isAssignee = !!currentUserId && currentUserId === assigneeId;
  const canDraft = permissions.canUpload && !underReview;

  function removeDraft(d: DeliverableListItem) {
    if (!window.confirm(`Remove your unsubmitted draft of "${d.name}"?`)) return;
    setActionError(null);
    removeDraftMutation.mutate(d.id, { onError: (err) => setActionError(getErrorMessage(err)) });
  }
  const [actionError, setActionError] = useState<string | null>(null);
  const [integratedIds, setIntegratedIds] = useState<Set<string>>(new Set());

  // The assignee controls the submission: remove a rejected design, or withdraw a design awaiting review. The server
  // decides who may and whether the design is still open to it; the confirmation says what is kept.
  function withdrawDesign(d: DeliverableListItem, pending: boolean) {
    const question = pending
      ? "Withdraw this design from review? It will no longer be waiting for a decision."
      : "Remove this design from the current submission?";
    const keeps = " Its previous versions, review feedback and revision history will be preserved. Linked revision subtasks are kept as they are.";
    if (!window.confirm(question + keeps)) return;
    setActionError(null);
    withdrawMutation.mutate(d.id, { onError: (err) => setActionError(getErrorMessage(err)) });
  }

  // The parent task's assignee, for a rejected subtask design: return the subtask to the person who submitted it.
  function returnToContributor(d: DeliverableListItem) {
    const who = d.attribution?.originalContributor ?? "the original contributor";
    if (!window.confirm(`Return this subtask to ${who} with the reviewer's feedback? Its earlier submissions and history are kept.`)) return;
    setActionError(null);
    returnMutation.mutate(d.id, { onError: (err) => setActionError(getErrorMessage(err)) });
  }

  function download(d: DeliverableListItem) {
    const version = d.latestVersion;
    if (!version) return;
    // Always the signed-in download route, so every file type works and nothing depends on a public URL.
    const url = `/api/tasks/${taskId}/deliverables/${d.id}/versions/${version.id}/download`;
    authenticatedDownload(url, version.originalName || d.name).catch((err: unknown) =>
      setActionError(getErrorMessage(err)),
    );
  }

  function integrate(d: DeliverableListItem) {
    const version = d.latestVersion;
    if (!version) return;
    setActionError(null);
    integrateMutation.mutate(
      { deliverableId: d.id, versionId: version.id },
      {
        onSuccess: () => setIntegratedIds((prev) => new Set(prev).add(version.id)),
        onError: (err) => setActionError(getErrorMessage(err)),
      },
    );
  }

  const [modalTarget, setModalTarget] = useState<ModalTarget | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const items = deliverables || [];
  // Each design sits in one section, by the status of its latest version. Empty sections are not shown.
  const sections = groupDesignsBySection(items);

  const previewable = items.filter(
    (d) => d.latestVersion?.url && d.latestVersion.mimeType?.startsWith("image/"),
  );

  const stepLightbox = useCallback(
    (direction: number) => {
      setLightboxIndex((i) =>
        i === null
          ? null
          : (i + direction + previewable.length) % previewable.length,
      );
    },
    [previewable.length],
  );

  useEffect(() => {
    if (lightboxIndex === null) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [lightboxIndex, stepLightbox]);

  function openModal(target: ModalTarget) {
    setSelectedFile(null);
    setModalError(null);
    setModalTarget(target);
  }

  function closeModal() {
    if (createMutation.isPending || uploadMutation.isPending) return;
    setModalTarget(null);
    setModalError(null);
  }

  function upload() {
    if (!selectedFile) {
      setModalError("Please choose an image to upload.");
      return;
    }
    setModalError(null);
    if (modalTarget?.mode === "version") {
      uploadMutation.mutate(
        { deliverableId: modalTarget.deliverable.id, file: selectedFile },
        {
          onSuccess: () => {
            setModalTarget(null);
            setSelectedFile(null);
          },
          onError: (err) => setModalError(getErrorMessage(err)),
        },
      );
      return;
    }
    createMutation.mutate(selectedFile, {
      onSuccess: () => {
        setModalTarget(null);
        setSelectedFile(null);
      },
      onError: (err) => setModalError(getErrorMessage(err)),
    });
  }

  const mutationPending =
    createMutation.isPending || uploadMutation.isPending;

  const active =
    lightboxIndex !== null ? previewable[lightboxIndex] : null;
  const modalTitle =
    modalTarget?.mode === "version" ? "Upload New Version" : "Add Design";
  const uploadDialog = useDialogFocus(modalTarget !== null, closeModal);
  const previewDialog = useDialogFocus(lightboxIndex !== null, () => setLightboxIndex(null));

  return (
    <>
      <Card className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#080D69]">
            Design Previews
          </h3>
          {canDraft && (
            <button
              type="button"
              onClick={() => openModal({ mode: "create" })}
              className="flex items-center gap-1 rounded-lg bg-[#030526] px-3 py-1.5 text-[11px] font-medium text-white hover:bg-[#0a0f3a] transition-colors"
            >
              <Plus className="h-3 w-3" />
              Add Design
            </button>
          )}
        </div>
        {underReview && permissions.canUpload && (
          <p className="mb-3 text-[11px] text-[#6B7280]">
            Designs are locked while this task is under review.
          </p>
        )}
        {canIntegrate && items.some((d) => !d.withdrawn && d.latestVersion?.approvalStatus === "APPROVED" && !integratedIds.has(d.latestVersion.id)) && (
          <div className="mb-3"><WorkflowContext title="Ready for integration">Approved designs can be added to the parent task as drafts. The parent submission still requires its own review.</WorkflowContext></div>
        )}
        {error && (
          <div className="mb-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[12px] font-medium text-[#DC2626]">
            {getErrorMessage(error)}
          </div>
        )}
        {actionError && (
          <div className="mb-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[12px] font-medium text-[#DC2626]">
            {actionError}
          </div>
        )}
        {isLoading ? (
          <div role="status" aria-label="Loading designs" className="design-grid">
            {["first", "second", "third"].map((key) => <div key={key} aria-hidden="true" className="min-w-0 max-w-[20rem] overflow-hidden rounded-lg border border-[#E5E7EB]">
              <div className="aspect-[4/3] animate-pulse bg-[#F6F7FB]" />
              <div className="space-y-3 p-3"><div className="h-4 w-3/4 animate-pulse rounded bg-gray-100" /><div className="h-3 w-1/2 animate-pulse rounded bg-gray-100" /><div className="h-8 animate-pulse rounded bg-gray-100" /></div>
            </div>)}
          </div>
        ) : items.length === 0 ? (
          <p className="text-xs text-[#9CA3AF]">
            {isAssignee ? "No design previews yet." : "No designs submitted yet."}
          </p>
        ) : (
          <div className="space-y-4">
            {sections.map((section) => (
              <section
                key={section.key}
                aria-labelledby={`design-section-${section.key}`}
                className="border-t border-[#E5E7EB] pt-4 first:border-t-0 first:pt-0"
              >
                <h4
                  id={`design-section-${section.key}`}
                  className="mb-3 flex items-center gap-2 text-[12px] font-semibold text-[#374151]"
                >
                  <span className={`h-2 w-2 rounded-full ${SECTION_STYLE[section.key].dot}`} aria-hidden="true" />
                  {section.title}
                  <span className="rounded-full border border-[#E5E7EB] bg-white px-1.5 py-0.5 text-[10px] font-medium text-[#6B7280]">
                    {section.items.length}
                  </span>
                </h4>
                {section.key === "drafts" && (
                  <p className="-mt-1 mb-3 text-[11px] text-[#6B7280]">
                    Reviewers can&apos;t see drafts. Submit for Review sends your drafts to them.
                  </p>
                )}
                {section.key === "removed" && !showRemoved ? (
                  <button
                    type="button"
                    onClick={() => setShowRemoved(true)}
                    className="text-[12px] font-medium text-[#5F6799] hover:underline"
                  >
                    Show {section.items.length} removed {section.items.length === 1 ? "design" : "designs"}
                  </button>
                ) : (
                <div className="design-grid">
            {section.items.map((d) => {
              const version = d.latestVersion;
              const isPreviewable =
                !!version?.url && version.mimeType?.startsWith("image/");
              const isDraftVersion = version?.approvalStatus === "DRAFT";
              const submitted = isDraftVersion ? (d.lastSubmittedVersion ?? null) : null;
              // While you prepare a correction, the feedback on what was submitted stays in front of you.
              const feedback = designFeedback(submitted ?? version);
              return (
                <div
                  key={d.id}
                  className="design-card group flex flex-col rounded-lg border border-[#E5E7EB] bg-white"
                >
                  {isPreviewable ? (
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex(
                          previewable.findIndex((p) => p.id === d.id),
                        )
                      }
                      className="design-card-preview block bg-[#F6F7FB]"
                    >
                      <BlobImage
                        src={version!.url!}
                        alt={d.name}
                        className="h-full w-full object-contain"
                        fallbackClassName="flex h-full w-full items-center justify-center bg-[#F6F7FB]"
                      />
                    </button>
                  ) : (
                    <div className="design-card-preview flex items-center justify-center bg-[#F6F7FB]">
                      <span title={version?.fileExpiredAt ? expiredFileNotice(version.fileExpiredAt) : version?.originalName || d.name} className="block w-full min-w-0 truncate px-3 text-center text-xs text-[#9CA3AF]">
                        {version?.fileExpiredAt
                          ? expiredFileNotice(version.fileExpiredAt)
                          : version?.originalName || d.name}
                      </span>
                    </div>
                  )}
                  <div className="design-card-body flex min-w-0 flex-col px-3 py-2">
                    <div className="flex min-w-0 flex-col gap-1.5">
                      <div className="flex w-full min-w-0 flex-col">
                        <p title={version?.originalName && version.originalName !== d.name ? `${d.name}\n${version.originalName}` : d.name} className="w-full min-w-0 truncate text-[11px] font-medium text-[#374151]">
                          {d.name}
                        </p>
                        {d.withdrawn && (
                          <p className="text-[10px] font-medium text-[#B45309]">Removed from the submission</p>
                        )}
                        {decisionContext?.isSubtask && decisionContext.assigneeName && (
                          <p className="max-w-full text-[10px] break-words [overflow-wrap:anywhere] text-[#6B7280]">Subtask assigned to {decisionContext.assigneeName}</p>
                        )}
                        {d.attribution?.latestSubmittedBy && (
                          <p className="max-w-full text-[10px] break-words [overflow-wrap:anywhere] text-[#6B7280]">
                            Submitted by {d.attribution.latestSubmittedBy}
                            {d.attribution.originalContributor &&
                            d.attribution.originalContributor !== d.attribution.latestSubmittedBy
                              ? ` · originally ${d.attribution.originalContributor}`
                              : ""}
                          </p>
                        )}
                        <p className="text-[10px] text-[#9CA3AF]">
                          {version
                            ? `${versionLabel(version.versionNumber)} • ${formatDate(version.createdAt)}`
                            : "No version yet"}
                        </p>
                      </div>
                      {d.withdrawn ? (
                        <span className="rounded-full bg-[#E5E7EB] px-2 py-0.5 text-[10px] font-medium text-[#374151]">Removed</span>
                      ) : (
                        d.historicalApproval && version?.approvalStatus !== "DRAFT" ? <span className="max-w-full text-[10px] font-medium break-words text-[#6B7280]">Previously approved · awaiting resubmission</span> : <StatusChip status={d.effectiveApprovalStatus ?? version?.approvalStatus ?? d.approvalStatus} />
                      )}
                    </div>
                    {d.revisionRequest?.feedback && !d.fromSubtask && version?.approvalStatus === "APPROVED" && (
                      <p className="mt-1.5 whitespace-pre-wrap break-words text-[11px] text-[#4B5563]">
                        <span className="font-medium text-[#B45309]">Revision requested: </span>
                        {d.revisionRequest.feedback}
                      </p>
                    )}
                    {submitted && (
                      <p className="mt-1.5 text-[11px] text-[#6B7280]">
                        Submitted v{submitted.versionNumber}
                        {submitted.approvalStatus
                          ? `: ${STATUS_CONFIG[submitted.approvalStatus].label}`
                          : ""}
                      </p>
                    )}
                    {feedback && (
                      <p className="mt-1.5 whitespace-pre-wrap break-words text-[11px] text-[#4B5563]">
                        <span
                          className={`font-medium ${section.key === "rejected" ? "text-[#B91C1C]" : "text-[#B45309]"}`}
                        >
                          {feedback.label}:{" "}
                        </span>
                        {feedback.text}
                      </p>
                    )}
                    </div>
                    <div className="design-card-footer px-3 pb-2 pt-2">
                    <div className="design-card-actions items-center">
                      {d.withdrawn && (
                        <button
                          type="button"
                          onClick={() => router.push(`/approvals/${taskId}/${d.id}`)}
                          className="inline-flex h-7 items-center justify-center gap-1 rounded-md border border-[#D8DCE8] bg-white px-2 text-[11px] font-medium text-[#5F6799] hover:bg-gray-50 transition-colors"
                        >
                          View history
                        </button>
                      )}
                      {d.canUploadUnsubmitted && (
                        <button
                          type="button"
                          onClick={() => openModal({ mode: "version", deliverable: d })}
                          className="inline-flex h-7 items-center justify-center gap-1 rounded-md border border-[#5665F8] bg-white px-2 text-[11px] font-medium text-[#3B45C9] hover:bg-[#F5F6FF] transition-colors"
                        >
                          <Upload className="h-3 w-3" />
                          Upload design
                        </button>
                      )}
                      {d.canDeleteEmpty && (
                        <button
                          type="button"
                          onClick={() => {
                            if (!window.confirm(`Remove "${d.name}"? It has no files, so nothing is lost.`)) return;
                            setActionError(null);
                            deleteEmptyMutation.mutate(d.id, { onError: (err) => setActionError(getErrorMessage(err)) });
                          }}
                          disabled={deleteEmptyMutation.isPending}
                          className="inline-flex h-7 items-center justify-center gap-1 rounded-md border border-[#FECACA] bg-white px-2 text-[11px] font-medium text-[#DC2626] hover:bg-[#FEF2F2] transition-colors disabled:opacity-50"
                        >
                          <Trash2 className="h-3 w-3" />
                          Remove empty design
                        </button>
                      )}
                      {showsReviewAction(d, isDraftVersion, submitted !== null) && (
                        <button
                          type="button"
                          onClick={() =>
                            router.push(`/approvals/${taskId}/${d.id}`)
                          }
                          className="inline-flex h-7 flex-1 items-center justify-center gap-1 rounded-md bg-[#030526] px-2 text-[11px] font-medium text-white hover:bg-[#0a0f3a] transition-colors"
                        >
                          {reviewActionLabel(submitted !== null, version?.canDecide)}
                        </button>
                      )}
                      {version && !version.fileExpiredAt && (
                        <button
                          type="button"
                          onClick={() => download(d)}
                          className="inline-flex h-7 items-center justify-center gap-1 rounded-md border border-[#D8DCE8] bg-white px-2 text-[11px] font-medium text-[#5F6799] hover:bg-gray-50 transition-colors"
                          title="Download"
                        >
                          <Download className="h-3 w-3" />
                          Download
                        </button>
                      )}
                      {canIntegrate &&
                        version &&
                        (version.approvalStatus === "APPROVED" ||
                          (version.approvalStatus === null && !d.requiresApproval)) && (
                          <button
                            type="button"
                            onClick={() => integrate(d)}
                            disabled={integrateMutation.isPending || integratedIds.has(version.id)}
                            className="inline-flex h-7 items-center justify-center gap-1 rounded-md bg-[#030526] px-2 text-[11px] font-medium text-white hover:bg-[#0a0f3a] transition-colors disabled:opacity-50"
                          >
                            {integratedIds.has(version.id) ? "Added to task as draft" : "Integrate into task"}
                          </button>
                        )}
                      {isDraftVersion && permissions.canUpload && (
                        <button
                          type="button"
                          onClick={() => removeDraft(d)}
                          disabled={removeDraftMutation.isPending}
                          className="inline-flex h-7 items-center justify-center gap-1 rounded-md border border-[#FECACA] bg-white px-2 text-[11px] font-medium text-[#DC2626] hover:bg-[#FEF2F2] transition-colors disabled:opacity-50"
                        >
                          <Trash2 className="h-3 w-3" />
                          Remove draft
                        </button>
                      )}
                      {version?.canRemove && !version?.canWithdraw && (
                        <button
                          type="button"
                          onClick={() => withdrawDesign(d, false)}
                          disabled={withdrawMutation.isPending}
                          className="inline-flex h-7 items-center justify-center gap-1 rounded-md border border-[#FECACA] bg-white px-2 text-[11px] font-medium text-[#DC2626] hover:bg-[#FEF2F2] transition-colors disabled:opacity-50"
                        >
                          <Trash2 className="h-3 w-3" />
                          Remove Design
                        </button>
                      )}
                      {version?.canWithdraw && (
                        <button
                          type="button"
                          onClick={() => withdrawDesign(d, true)}
                          disabled={withdrawMutation.isPending}
                          className="inline-flex h-7 items-center justify-center gap-1 rounded-md border border-[#D8DCE8] bg-white px-2 text-[11px] font-medium text-[#5F6799] hover:bg-gray-50 transition-colors disabled:opacity-50"
                        >
                          Withdraw from Review
                        </button>
                      )}
                      {version?.canRevise && isDraftVersion && (
                        <button
                          type="button"
                          onClick={() => {
                            setActionError(null);
                            submitCorrectionMutation.mutate(undefined, { onError: (err) => setActionError(getErrorMessage(err)) });
                          }}
                          disabled={submitCorrectionMutation.isPending}
                          className="inline-flex h-7 items-center justify-center gap-1 rounded-md bg-[#030526] px-2 text-[11px] font-medium text-white hover:bg-[#0a0f3a] transition-colors disabled:opacity-50"
                        >
                          Submit Correction
                        </button>
                      )}
                      {(version?.canReturn || (d.fromSubtask && d.canRequestRevision)) && (
                        <button
                          type="button"
                          onClick={() => returnToContributor(d)}
                          disabled={returnMutation.isPending}
                          className="inline-flex h-7 items-center justify-center gap-1 rounded-md border border-[#D8DCE8] bg-white px-2 text-[11px] font-medium text-[#5F6799] hover:bg-gray-50 transition-colors disabled:opacity-50"
                        >
                          Return to Original Contributor
                        </button>
                      )}
                      {((canDraft && canUploadVersion(d, isAssignee)) || version?.canRevise) && (
                        <button
                          type="button"
                          onClick={() => openModal({ mode: "version", deliverable: d })}
                          className="inline-flex h-7 items-center justify-center gap-1 rounded-md border border-[#D8DCE8] bg-white px-2 text-[11px] font-medium text-[#5F6799] hover:bg-gray-50 transition-colors"
                        >
                          <Upload className="h-3 w-3" />
                          {isDraftVersion ? "Replace" : "Upload New Version"}
                        </button>
                      )}
                    </div>
                    {decisionContext && version && (
                      <div className="design-card-decisions mt-2">
                        <DesignRevisionActions
                          taskId={taskId}
                          design={d}
                          taskCompleted={decisionContext.taskCompleted}
                          version={version}
                          onChanged={() => refreshReview(queryClient, taskId)}
                        />
                      </div>
                    )}
                    </div>
                </div>
              );
            })}
                </div>
                )}
              </section>
            ))}
          </div>
        )}
      </Card>

      {modalTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <button
            type="button"
            className="absolute inset-0 h-full w-full bg-black/50 backdrop-blur-sm"
            onClick={closeModal}
            aria-label="Close modal"
          />
          <div
            ref={uploadDialog}
            tabIndex={-1}
            aria-label={modalTitle}
            role="dialog"
            aria-modal="true"
            className="relative flex max-h-[90vh] w-[calc(100%_-_2rem)] max-w-[480px] overflow-y-auto flex-col rounded-2xl bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-150"
          >
            <div className="flex items-center justify-between px-6 pt-6">
              <h3 className="text-lg font-bold text-[#111827]">{modalTitle}</h3>
              <button
                type="button"
                onClick={closeModal}
                disabled={mutationPending}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#6B7280] transition-colors hover:bg-gray-50 disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="px-6 py-5">
              <span className="mb-1 block text-[13px] font-medium text-[#374151]">
                File
              </span>
              <p className="mb-2 text-[12px] text-[#6B7280]">
                Any file up to 25MB: images, PDFs and more. It is saved as a private draft until you submit the task for
                review. Images can be commented on spot by spot during review.
              </p>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#D9DBEA] px-3 py-6 text-[13px] text-[#5F6799] transition-colors hover:border-[#5665F8] hover:text-[#5665F8]">
                <Upload className="h-4 w-4" />
                {selectedFile ? selectedFile.name : "Click to choose a file"}
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                />
              </label>
              {modalError && (
                <div className="mt-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] font-medium text-[#DC2626]">
                  {modalError}
                </div>
              )}
            </div>
            <div className="flex items-center justify-end gap-3 px-6 py-5">
              <button
                type="button"
                onClick={closeModal}
                disabled={mutationPending}
                className="inline-flex h-[38px] items-center rounded-lg border border-[#D8DCE8] bg-white px-5 text-[13px] font-medium text-[#5F6799] transition-colors hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={upload}
                disabled={mutationPending || !selectedFile}
                className="inline-flex h-[38px] items-center gap-2 rounded-lg bg-[#030526] px-5 text-[13px] font-medium text-white transition-colors hover:bg-[#0a0f3a] disabled:opacity-50"
              >
                {mutationPending && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                {mutationPending ? "Uploading..." : "Upload"}
              </button>
            </div>
          </div>
        </div>
      )}

      {active && lightboxIndex !== null && (
        <div ref={previewDialog} tabIndex={-1} role="dialog" aria-modal="true" aria-label={`Design preview: ${active.name}`} className="fixed inset-0 z-50 flex items-center justify-center">
          <button
            type="button"
            className="absolute inset-0 h-full w-full bg-black/80 backdrop-blur-sm"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close preview"
          />
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            className="absolute top-6 right-6 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => stepLightbox(-1)}
            disabled={previewable.length <= 1}
            className="absolute left-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 disabled:opacity-30 transition-colors"
            aria-label="Previous"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={() => stepLightbox(1)}
            disabled={previewable.length <= 1}
            className="absolute right-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 disabled:opacity-30 transition-colors"
            aria-label="Next"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
          <figure className="relative z-[5] max-h-[85vh] max-w-[90vw]">
            {active.latestVersion?.url && (
              <BlobImage
                src={active.latestVersion.url}
                alt={active.name}
                className="max-h-[85vh] max-w-[90vw] rounded-lg object-contain"
                fallbackClassName="flex h-[40vh] w-[60vw] items-center justify-center bg-black/20 rounded-lg"
              />
            )}
            <figcaption className="mt-2 flex items-center justify-center gap-2 text-center text-[13px] text-white">
              <span>
                {active.name} ({lightboxIndex + 1}/{previewable.length})
              </span>
              {active.latestVersion?.url && (
                <button
                  type="button"
                  onClick={() => {
                    const url = active.latestVersion!.url!;
                    const filename = active.latestVersion!.originalName || active.name;
                    if (isApiUrl(url)) {
                      authenticatedDownload(url, filename);
                    } else {
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = filename;
                      a.click();
                    }
                  }}
                  className="text-white/60 hover:text-white transition-colors"
                  title="Download"
                >
                  <Download className="h-4 w-4" />
                </button>
              )}
            </figcaption>
          </figure>
        </div>
      )}
    </>
  );
}
