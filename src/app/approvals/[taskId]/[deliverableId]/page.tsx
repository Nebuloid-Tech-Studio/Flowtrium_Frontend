"use client";

import {
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  FileImage,
  Fullscreen,
  Loader2,
  MessageSquare,
  Minus,
  Plus,
  Send,
  Trash2,
  X,
  XCircle,
  ZoomIn,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import BackLink from "@/components/navigation/BackLink";
import PageHeader from "@/components/navigation/PageHeader";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import BlobFrame from "@/components/ui/BlobFrame";
import BlobImage from "@/components/ui/BlobImage";
import Card from "@/components/ui/Card";
import {
  approveDeliverableVersion,
  getDeliverable,
  getDeliverableVersions,
  rejectDeliverableVersion,
  requestChangesDeliverableVersion,
} from "@/services/deliverable.service";
import {
  useCreateDeliverableAnnotation,
  useDeleteDeliverableAnnotation,
  useDeliverableAnnotations,
} from "@/hooks/use-deliverable-annotations";
import { decodeAccessToken } from "@/lib/utils";
import { getTaskActivity, getTaskById } from "@/services/task.service";
import { formatDistanceToNow } from "@/lib/date-format";
import type {
  DeliverableAnnotation,
  DeliverableListItem,
  DeliverableVersion,
  DeliverableApprovalState,
} from "@/types/deliverable";
import type { TaskActivityLog, TaskReviewDetail } from "@/types/task";
import { canTakeDesignAction } from "@/lib/design-decision";
import DesignRevisionActions from "@/components/approvals/DesignRevisionActions";
import { versionLabel } from "@/lib/work-history";
import { reviewPageTools } from "@/lib/draft-review";
import { expiredFileNotice } from "@/lib/design-sections";
import { authenticatedDownload, errorText } from "@/components/files-assets/file-utils";
import { decisionWords } from "@/lib/approvals-view";
import { DASHBOARD_KEY } from "@/hooks/use-dashboard";
import ApprovalConfirmDialog from "@/components/ui/ApprovalConfirmDialog";

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function formatDate(d: string | null | undefined): string {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(d: string | null | undefined): string {
  if (!d) return "—";
  const date = new Date(d);
  return (
    date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }) +
    " " +
    date.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    })
  );
}

function getStatusConfig(status: DeliverableApprovalState | null): {
  label: string;
  variant: "success" | "warning" | "danger" | "info";
  color: string;
} {
  switch (status) {
    case "APPROVED":
      return { label: "Approved", variant: "success", color: "#22C55E" };
    case "PENDING_APPROVAL":
      return { label: "Pending Review", variant: "warning", color: "#F59E0B" };
    case "REJECTED":
      return { label: "Rejected", variant: "danger", color: "#EF4444" };
    case "CHANGES_REQUESTED":
      return {
        label: "Changes Requested",
        variant: "warning",
        color: "#F59E0B",
      };
    case "DRAFT":
      return { label: "Draft · Not submitted", variant: "info", color: "#3B82F6" };
    default:
      return { label: "Unknown", variant: "info", color: "#3B82F6" };
  }
}

function getDecisionIcon(status: DeliverableApprovalState | null) {
  switch (status) {
    case "APPROVED":
      return <CheckCircle2 className="h-3.5 w-3.5 text-[#22C55E]" />;
    case "REJECTED":
      return <XCircle className="h-3.5 w-3.5 text-[#EF4444]" />;
    case "CHANGES_REQUESTED":
      return <MessageSquare className="h-3.5 w-3.5 text-[#F59E0B]" />;
    default:
      return null;
  }
}

function getDecisionLabel(status: DeliverableApprovalState | null) {
  switch (status) {
    case "APPROVED":
      return "Approved";
    case "REJECTED":
      return "Rejected";
    case "CHANGES_REQUESTED":
      return "Changes Requested";
    default:
      return null;
  }
}

function formatActivityAction(log: TaskActivityLog): string {
  const actor = log.actor?.name || "Someone";
  const details = log.details;
  switch (log.action) {
    case "DELIVERABLE_UPLOADED":
      return `${actor} uploaded a new version (v${details?.versionNumber || "?"})`;
    case "DELIVERABLE_SUBMITTED":
      return `${actor} submitted version ${details?.versionNumber || "?"} for approval`;
    case "DELIVERABLE_APPROVED":
      return `${actor} approved version ${details?.versionNumber || "?"}`;
    case "DELIVERABLE_REJECTED":
      return `${actor} rejected version ${details?.versionNumber || "?"}`;
    case "DELIVERABLE_CHANGES_REQUESTED":
      return `${actor} requested changes on version ${details?.versionNumber || "?"}`;
    case "CREATED":
      return `${actor} created this deliverable`;
    default:
      return `${actor} performed an action`;
  }
}

function getDecisionComment(log: TaskActivityLog): string | null {
  const comment = log.details?.decisionComment;
  return typeof comment === "string" && comment.trim() ? comment : null;
}

function DecisionModal({
  open,
  title,
  actionLabel,
  actionColor,
  loading,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  actionLabel: string;
  actionColor: string;
  loading: boolean;
  onConfirm: (comment: string) => void;
  onClose: () => void;
}) {
  const [comment, setComment] = useState("");

  useEffect(() => {
    if (open) setComment("");
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <button
        type="button"
        className="absolute inset-0 h-full w-full bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-label="Close modal"
      />
      <div
        role="dialog"
        aria-modal="true"
        className="relative flex w-[480px] flex-col rounded-2xl bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-150"
      >
        <div className="flex items-center justify-between px-6 pt-6">
          <h3 className="text-lg font-bold text-[#111827]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#6B7280] transition-colors hover:bg-gray-50 disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="px-6 py-5">
          <label className="mb-1 block text-[13px] font-medium text-[#374151]">
            Comment <span className="text-[#9CA3AF]">(required)</span>
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={4}
            className="w-full rounded-lg border border-[#D9DBEA] px-3 py-2 text-[13px] text-[#374151] placeholder:text-[#9CA3AF] focus:border-[#5665F8] focus:outline-none focus:ring-1 focus:ring-[#5665F8] resize-none"
            placeholder="Provide your feedback..."
          />
        </div>
        <div className="flex items-center justify-end gap-3 px-6 py-5">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="inline-flex h-[38px] items-center rounded-lg border border-[#D8DCE8] bg-white px-5 text-[13px] font-medium text-[#5F6799] transition-colors hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              if (comment.trim()) onConfirm(comment.trim());
            }}
            disabled={loading || !comment.trim()}
            className="inline-flex h-[38px] items-center gap-2 rounded-lg px-5 text-[13px] font-medium text-white transition-colors disabled:opacity-50"
            style={{ backgroundColor: actionColor }}
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? "Submitting..." : actionLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ApprovalReviewPage() {
  const params = useParams<{ taskId: string; deliverableId: string }>();
  const taskId = params.taskId;
  const deliverableId = params.deliverableId;

  const queryClient = useQueryClient();

  const [deliverable, setDeliverable] = useState<DeliverableListItem | null>(
    null,
  );
  const [taskDetail, setTaskDetail] = useState<TaskReviewDetail | null>(null);
  const [versions, setVersions] = useState<DeliverableVersion[]>([]);
  const [activityLogs, setActivityLogs] = useState<TaskActivityLog[]>([]);
  const [selectedVersionIndex, setSelectedVersionIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [zoom, setZoom] = useState(100);
  const [fullscreen, setFullscreen] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);

  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [changesModalOpen, setChangesModalOpen] = useState(false);
  const [approveConfirmOpen, setApproveConfirmOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [delRes, verRes, actRes, taskRes] = await Promise.all([
        getDeliverable(taskId, deliverableId),
        getDeliverableVersions(taskId, deliverableId),
        getTaskActivity(taskId),
        getTaskById(taskId),
      ]);
      setDeliverable(delRes.data || null);
      setTaskDetail(taskRes.data || null);
      const versionList = verRes.data || [];
      setVersions(versionList);
      setSelectedVersionIndex(
        versionList.findIndex((v) => v.id === delRes.data?.latestVersion?.id),
      );
      setActivityLogs(actRes.data || []);
    } catch (err: unknown) {
      const e = err as { message?: string };
      setError(e?.message || "Failed to load deliverable review data.");
    } finally {
      setLoading(false);
    }
  }, [taskId, deliverableId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const selectedVersion = versions[selectedVersionIndex] || null;

  const selectedVersionId = selectedVersion?.id ?? null;
  const tools = reviewPageTools(selectedVersion?.approvalStatus, taskDetail?.permissions?.canComment === true);
  const { data: annotationsData, isLoading: annotationsLoading } =
    useDeliverableAnnotations(taskId, deliverableId, selectedVersionId);
  const annotations: DeliverableAnnotation[] = annotationsData || [];
  const createAnnotationMutation = useCreateDeliverableAnnotation(
    taskId,
    deliverableId,
    selectedVersionId,
  );
  const deleteAnnotationMutation = useDeleteDeliverableAnnotation(
    taskId,
    deliverableId,
    selectedVersionId,
  );
  const currentUserId = useMemo(() => decodeAccessToken()?.userId ?? null, []);

  const [commentMode, setCommentMode] = useState(false);
  const [draftPin, setDraftPin] = useState<{ x: number; y: number } | null>(
    null,
  );
  const [draftText, setDraftText] = useState("");
  const [commentError, setCommentError] = useState<string | null>(null);
  const [selectedAnnotationId, setSelectedAnnotationId] = useState<
    string | null
  >(null);

  useEffect(() => {
    setCommentMode(false);
    setDraftPin(null);
    setDraftText("");
    setCommentError(null);
    setSelectedAnnotationId(null);
  }, [selectedVersionId]);

  useEffect(() => {
    if (!commentMode) {
      setDraftPin(null);
      setDraftText("");
      setCommentError(null);
    }
  }, [commentMode]);

  const deliverableActivity = useMemo(() => {
    return activityLogs.filter((log) => {
      const d = log.details;
      if (!d) return false;
      if (
        log.action === "DELIVERABLE_UPLOADED" ||
        log.action === "DELIVERABLE_SUBMITTED" ||
        log.action === "DELIVERABLE_APPROVED" ||
        log.action === "DELIVERABLE_REJECTED" ||
        log.action === "DELIVERABLE_CHANGES_REQUESTED"
      ) {
        return d.deliverableId === deliverableId;
      }
      if (log.action === "CREATED" && d.type === "DELIVERABLE_CREATED") {
        return d.deliverableId === deliverableId;
      }
      return false;
    });
  }, [activityLogs, deliverableId]);

  function handleZoomIn() {
    setZoom((z) => Math.min(z + 25, 300));
  }

  function handleZoomOut() {
    setZoom((z) => Math.max(z - 25, 25));
  }

  function handleDownload() {
    if (!selectedVersion || selectedVersion.fileExpiredAt) return;
    if (selectedVersion.deliveryType === "LINK") {
      if (selectedVersion.url) window.open(selectedVersion.url, "_blank", "noopener,noreferrer");
      return;
    }
    setActionError(null);
    // The signed-in download route, as the task page uses: it works for private and Google Drive files alike.
    authenticatedDownload(
      `/api/tasks/${taskId}/deliverables/${deliverableId}/versions/${selectedVersion.id}/download`,
      selectedVersion.originalName,
    ).catch((err: unknown) => setActionError(errorText(err, "The file could not be downloaded.")));
  }

  /** After a decision: this page, and the Approvals list and its counts. */
  async function refreshAfterDecision() {
    void queryClient.invalidateQueries({ queryKey: ["approvals"] });
    void queryClient.invalidateQueries({ queryKey: ["approval-obligations"] });
    void queryClient.invalidateQueries({ queryKey: ["task-reviews"] });
    void queryClient.invalidateQueries({ queryKey: DASHBOARD_KEY });
    await fetchData();
  }

  function handleFullscreen() {
    if (!previewRef.current) return;
    if (!fullscreen) {
      previewRef.current.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
    setFullscreen(!fullscreen);
  }

  async function handleApprove(comment?: string) {
    if (!selectedVersion || !deliverable) return;
    setActionLoading(true);
    setActionError(null);
    try {
      await approveDeliverableVersion(
        taskId,
        deliverableId,
        selectedVersion.id,
        comment,
      );
      setApproveConfirmOpen(false);
      await refreshAfterDecision();
    } catch (err: unknown) {
      const e = err as { message?: string };
      setActionError(e?.message || "Failed to approve. Please try again.");
    } finally {
      setActionLoading(false);
    }
  }

  async function handleReject(comment: string) {
    if (!selectedVersion || !deliverable) return;
    setActionLoading(true);
    setActionError(null);
    try {
      await rejectDeliverableVersion(
        taskId,
        deliverableId,
        selectedVersion.id,
        comment,
      );
      setRejectModalOpen(false);
      await refreshAfterDecision();
    } catch (err: unknown) {
      const e = err as { message?: string };
      setActionError(e?.message || "Failed to reject. Please try again.");
    } finally {
      setActionLoading(false);
    }
  }

  async function handleRequestChanges(comment: string) {
    if (!selectedVersion || !deliverable) return;
    setActionLoading(true);
    setActionError(null);
    try {
      await requestChangesDeliverableVersion(
        taskId,
        deliverableId,
        selectedVersion.id,
        comment,
      );
      setChangesModalOpen(false);
      await refreshAfterDecision();
    } catch (err: unknown) {
      const e = err as { message?: string };
      setActionError(
        e?.message || "Failed to request changes. Please try again.",
      );
    } finally {
      setActionLoading(false);
    }
  }

  function toggleCommentMode() {
    if (!tools.annotate) return;
    setCommentMode((m) => !m);
  }

  function handleImageClick(e: React.MouseEvent<HTMLImageElement>) {
    if (!commentMode || !tools.annotate) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    if (x < 0 || x > 1 || y < 0 || y > 1) return;
    setDraftPin({ x, y });
    setDraftText("");
    setCommentError(null);
    setSelectedAnnotationId(null);
  }

  function handleSubmitAnnotation() {
    if (!draftPin || !draftText.trim()) return;
    setCommentError(null);
    createAnnotationMutation.mutate(
      { x: draftPin.x, y: draftPin.y, comment: draftText.trim() },
      {
        onSuccess: () => {
          setDraftPin(null);
          setDraftText("");
        },
        onError: (err) => {
          const e = err as { message?: string };
          setCommentError(e?.message || "Failed to add your comment.");
        },
      },
    );
  }

  function handleDeleteAnnotation(annotationId: string) {
    setCommentError(null);
    deleteAnnotationMutation.mutate(annotationId, {
      onSuccess: () => {
        if (selectedAnnotationId === annotationId) {
          setSelectedAnnotationId(null);
        }
      },
      onError: (err) => {
        const e = err as { message?: string };
        setCommentError(e?.message || "Failed to delete the comment.");
      },
    });
  }

  function canDeleteAnnotation(annotation: DeliverableAnnotation): boolean {
    if (taskDetail?.permissions?.canEdit) return true;
    if (currentUserId !== null && annotation.userId === currentUserId) {
      return true;
    }
    return false;
  }

  // A design is decided on its own approval state, as the server decides it. The task's review state is not involved.
  const canTakeAction = canTakeDesignAction(selectedVersion);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="h-8 w-8 animate-spin text-[#5665F8]" />
      </div>
    );
  }

  if (error || !deliverable) {
    return (
      <div className="flex flex-col items-center gap-4 py-32">
        <XCircle className="h-12 w-12 text-[#EF4444]" />
        <p className="text-sm text-[#EF4444]">
          {error || "Deliverable not found."}
        </p>
        <BackLink href="/approvals" label="Back to Approvals" />
      </div>
    );
  }

  // The latest version's badge presents what the design stands for now: an open revision round or an undecided
  // higher level overriding an approved record. An older version browsed here keeps showing its own true history.
  const isLatestVersionSelected = selectedVersion?.versionNumber === deliverable.latestVersionNumber;
  const statusConfig = getStatusConfig(
    (isLatestVersionSelected ? deliverable.effectiveApprovalStatus : null) ||
      selectedVersion?.approvalStatus ||
      deliverable.approvalStatus,
  );

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <PageHeader
        breadcrumbs={[
          { label: "Approvals", href: "/approvals" },
          { label: "Review" },
        ]}
        title={deliverable.name}
        actionsInline
        actions={
          <div className="flex flex-col items-end gap-2">
            <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
            {/* Approval Actions */}
            <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-2">
              {actionError && (
                <span className="w-full text-right text-xs font-medium text-[#EF4444]">
                  {actionError}
                </span>
              )}
              {selectedVersion && (
                <span className="flex items-center gap-2">
                  {getDecisionIcon(selectedVersion.approvalStatus)}
                  <span className="text-xs text-[#374151]">
                    {getDecisionLabel(selectedVersion.approvalStatus) ||
                      (selectedVersion.approvalStatus === "DRAFT"
                        ? "Not submitted yet"
                        : selectedVersion.approvalStatus === "PENDING_APPROVAL" &&
                            (taskDetail?.status?.name ?? "").toLowerCase() !== "under review"
                          ? "Can be decided once the task is submitted for review"
                          : "Awaiting review")}
                  </span>
                </span>
              )}
              {canTakeAction ? (
                <>
                  <button
                    type="button"
                    onClick={() => setChangesModalOpen(true)}
                    disabled={actionLoading}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#F59E0B] bg-white px-4 text-[13px] font-medium text-[#F59E0B] transition-colors hover:bg-[#F59E0B1A] disabled:opacity-50"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    Request Changes
                  </button>
                  <button
                    type="button"
                    onClick={() => setRejectModalOpen(true)}
                    disabled={actionLoading}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#EF4444] bg-white px-4 text-[13px] font-medium text-[#EF4444] transition-colors hover:bg-[#EF44441A] disabled:opacity-50"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActionError(null);
                      setApproveConfirmOpen(true);
                    }}
                    disabled={actionLoading}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#22C55E] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#16A34A] disabled:opacity-50"
                  >
                    {actionLoading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    )}
                    Approve
                  </button>
                </>
              ) : (
                <span className="text-xs text-[#9CA3AF]">
                  {selectedVersion?.approvalStatus === "APPROVED"
                    ? "This design has been approved"
                    : selectedVersion?.approvalStatus === "REJECTED"
                      ? "This design has been rejected"
                      : selectedVersion?.approvalStatus === "CHANGES_REQUESTED"
                        ? "Changes have been requested"
                        : "No action available"}
                </span>
              )}
              {deliverable && taskDetail && (
                <DesignRevisionActions
                  taskId={taskId}
                  design={deliverable}
                  taskCompleted={taskDetail.status?.isCompleted === true}
                  version={selectedVersion}
                  onChanged={() => {
                    void refreshAfterDecision();
                  }}
                />
              )}
            </div>
          </div>
        }
      />

      {/* Main content: Preview canvas + Right sidebar */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_340px]">
        {/* Left: Design Preview Canvas */}
        <div className="flex flex-col gap-4">
          {/* Preview Canvas */}
          <div
            ref={previewRef}
            className="relative flex flex-col overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#1a1a2e]"
          >
            {/* Toolbar */}
            <div className="flex items-center justify-between border-b border-[#2a2a3e] bg-[#1a1a2e] px-4 py-2">
              <div className="flex items-center gap-1">
                <span className="text-xs font-medium text-white/70">
                  {selectedVersion?.originalName || "Design"}
                </span>
                {selectedVersion && (
                  <span className="ml-2 rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-white/50">
                    {versionLabel(selectedVersion.versionNumber)}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleZoomOut}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-white/60 transition-colors hover:bg-white/10 hover:text-white"
                  title="Zoom out"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-[40px] text-center text-xs text-white/70">
                  {zoom}%
                </span>
                <button
                  type="button"
                  onClick={handleZoomIn}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-white/60 transition-colors hover:bg-white/10 hover:text-white"
                  title="Zoom in"
                >
                  <Plus className="h-4 w-4" />
                </button>
                {tools.comments && (
                  <>
                    <div className="mx-1 h-4 w-px bg-white/20" />
                    <button
                      type="button"
                      onClick={toggleCommentMode}
                      disabled={!tools.annotate || !selectedVersion}
                      className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
                        commentMode
                          ? "bg-[#030526] text-white"
                          : "text-white/60 hover:bg-white/10 hover:text-white"
                      } disabled:cursor-not-allowed disabled:text-white/40 disabled:hover:bg-transparent`}
                      title={
                        taskDetail?.permissions?.canComment
                          ? "Comment"
                          : "You don't have permission to comment"
                      }
                    >
                      <MessageSquare className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      className="flex h-7 w-7 items-center justify-center rounded-md text-white/40 transition-colors hover:bg-white/10 hover:text-white/60"
                      title="Highlight (coming soon)"
                      disabled
                    >
                      <ZoomIn className="h-4 w-4" />
                    </button>
                  </>
                )}
                <div className="mx-1 h-4 w-px bg-white/20" />
                <button
                  type="button"
                  onClick={handleDownload}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-white/60 transition-colors hover:bg-white/10 hover:text-white"
                  title="Download"
                >
                  <Download className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleFullscreen}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-white/60 transition-colors hover:bg-white/10 hover:text-white"
                  title="Fullscreen"
                >
                  <Fullscreen className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Image Canvas */}
            <div className="flex min-h-[500px] items-center justify-center overflow-auto p-4">
              {selectedVersion?.fileExpiredAt ? (
                <p role="status" className="max-w-sm text-center text-[13px] text-white/70">
                  {expiredFileNotice(selectedVersion.fileExpiredAt)}
                </p>
              ) : selectedVersion?.url && selectedVersion.mimeType === "application/pdf" ? (
                <BlobFrame
                  src={selectedVersion.url}
                  title={selectedVersion.originalName}
                  errorText="This file couldn't be opened. It may have been removed from Google Drive. Upload it again as a new version."
                />
              ) : selectedVersion?.url &&
                selectedVersion.mimeType &&
                !selectedVersion.mimeType.startsWith("image/") ? (
                <p className="max-w-sm text-center text-[13px] text-white/60">
                  There is no preview for this type of file. Use the Download button above to open it.
                </p>
              ) : selectedVersion?.url ? (
                <div
                  className="relative w-fit max-w-full transition-transform duration-200"
                  style={{ transform: `scale(${zoom / 100})` }}
                >
                  {/* biome-ignore lint/performance/noImgElement: design preview from backend */}
                  <BlobImage
                    src={selectedVersion.url}
                    alt={selectedVersion.originalName}
                    onClick={handleImageClick}
                    className={`block max-w-full rounded-lg ${
                      commentMode ? "cursor-crosshair" : ""
                    }`}
                    fallbackClassName="flex min-h-[500px] items-center justify-center text-white/40"
                    errorText="This file couldn't be opened. It may have been removed from Google Drive. Upload it again as a new version."
                  />
                  {/* Annotation markers */}
                  {annotations.map((a, i) => {
                    const isSelected = selectedAnnotationId === a.id;
                    return (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() =>
                          setSelectedAnnotationId(isSelected ? null : a.id)
                        }
                        className={`absolute z-10 flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white shadow-lg transition-all ${
                          isSelected
                            ? "scale-125 bg-[#030526]"
                            : "bg-[#030526]/80 hover:scale-110"
                        }`}
                        style={{
                          left: `${a.x * 100}%`,
                          top: `${a.y * 100}%`,
                        }}
                        title={a.comment}
                        aria-label={a.comment}
                      >
                        <span className="text-[9px] font-bold leading-none text-white">
                          {i + 1}
                        </span>
                      </button>
                    );
                  })}
                  {/* Draft pin + composer */}
                  {draftPin && (
                    <>
                      <div
                        className="pointer-events-none absolute z-20 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#F59E0B] shadow-lg"
                        style={{
                          left: `${draftPin.x * 100}%`,
                          top: `${draftPin.y * 100}%`,
                        }}
                      />
                      <div
                        className="absolute z-30 w-72"
                        style={{
                          left: `${draftPin.x * 100}%`,
                          top: `${draftPin.y * 100}%`,
                          transform: [
                            draftPin.x < 0.2
                              ? "translateX(8px)"
                              : draftPin.x > 0.8
                                ? "translateX(calc(-100% - 8px))"
                                : "translateX(-50%)",
                            draftPin.y < 0.3
                              ? "translateY(20px)"
                              : "translateY(calc(-100% - 20px))",
                          ].join(" "),
                        }}
                      >
                        <div className="overflow-hidden rounded-lg border border-[#2a2a3e] bg-[#0d0d1f] shadow-2xl">
                          <textarea
                            value={draftText}
                            onChange={(e) => setDraftText(e.target.value)}
                            rows={3}
                            autoFocus
                            disabled={createAnnotationMutation.isPending}
                            placeholder="Add a comment..."
                            className="w-full resize-none border-0 bg-transparent px-3 py-2 text-[12px] text-white placeholder:text-white/40 focus:outline-none disabled:opacity-50"
                          />
                          {commentError && (
                            <p className="px-3 pb-1 text-[11px] text-[#FCA5A5]">
                              {commentError}
                            </p>
                          )}
                          <div className="flex items-center justify-end gap-2 border-t border-[#2a2a3e] bg-[#16162e] px-2 py-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setDraftPin(null);
                                setDraftText("");
                                setCommentError(null);
                              }}
                              disabled={createAnnotationMutation.isPending}
                              className="rounded px-2 py-1 text-[11px] text-white/60 hover:text-white disabled:opacity-50"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={handleSubmitAnnotation}
                              disabled={
                                !draftText.trim() ||
                                createAnnotationMutation.isPending
                              }
                              className="inline-flex items-center gap-1 rounded px-2.5 py-1 text-[11px] font-medium text-white disabled:opacity-50"
                              style={{ backgroundColor: "#030526" }}
                            >
                              {createAnnotationMutation.isPending ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <Send className="h-3 w-3" />
                              )}
                              Comment
                            </button>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                  {commentMode && (
                    <div className="pointer-events-none absolute top-2 left-2 z-20 rounded bg-white/10 px-2 py-1 text-[11px] font-medium text-white/80 backdrop-blur-sm">
                      Click anywhere on the design to leave a comment
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3 text-white/40">
                  <FileImage className="h-16 w-16" />
                  <p className="text-sm">No preview available</p>
                </div>
              )}
            </div>

            {/* Version Strip */}
            {versions.length > 0 && (
              <div className="flex items-center gap-2 border-t border-[#2a2a3e] bg-[#1a1a2e] px-4 py-3">
                {versions.map((v, i) => {
                  const isActive = i === selectedVersionIndex;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVersionIndex(i)}
                      className={`relative flex-shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                        isActive
                          ? "border-[#030526] shadow-lg shadow-[#030526]/30"
                          : "border-white/10 hover:border-white/30"
                      }`}
                    >
                      {v.url && v.mimeType?.startsWith("image/") ? (
                        <div className="h-14 w-14">
                          {/* biome-ignore lint/performance/noImgElement: version thumbnail from backend */}
                          <BlobImage
                            src={v.url}
                            alt={`v${v.versionNumber}`}
                            className="h-full w-full object-cover"
                            fallbackClassName="flex h-full w-full items-center justify-center bg-white/5"
                          />
                        </div>
                      ) : (
                        <div className="flex h-14 w-14 items-center justify-center bg-white/5">
                          <FileImage className="h-5 w-5 text-white/30" />
                        </div>
                      )}
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent px-1 py-0.5">
                        <span className="text-[9px] font-medium text-white">
                          {versionLabel(v.versionNumber)}
                        </span>
                      </div>
                      {v.approvalStatus === "APPROVED" && (
                        <div className="absolute top-0.5 right-0.5">
                          <CheckCircle2 className="h-3 w-3 text-[#22C55E]" />
                        </div>
                      )}
                      {v.approvalStatus === "REJECTED" && (
                        <div className="absolute top-0.5 right-0.5">
                          <XCircle className="h-3 w-3 text-[#EF4444]" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="flex flex-col gap-4">
          {/* Task Details */}
          <Card className="p-4">
            <h3 className="mb-3 text-sm font-semibold text-[#080D69]">
              Task Details
            </h3>
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs text-[#9CA3AF]">Task</span>
                <Link
                  href={`/tasks/${taskDetail?.id || taskId}`}
                  className="text-right text-xs font-medium text-[#030526] hover:underline"
                >
                  {taskDetail?.title || "—"}
                </Link>
              </div>
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs text-[#9CA3AF]">Project</span>
                <span className="text-right text-xs font-medium text-[#374151]">
                  {taskDetail?.project?.name || "—"}
                </span>
              </div>
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs text-[#9CA3AF]">Priority</span>
                <Badge
                  variant={
                    taskDetail?.priority === "HIGH" ||
                    taskDetail?.priority === "URGENT"
                      ? "high"
                      : taskDetail?.priority === "MEDIUM"
                        ? "medium"
                        : "low"
                  }
                >
                  {taskDetail?.priority || "—"}
                </Badge>
              </div>
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs text-[#9CA3AF]">Deadline</span>
                <span className="flex items-center gap-1 text-xs font-medium text-[#374151]">
                  <Calendar className="h-3 w-3 text-[#9CA3AF]" />
                  {formatDate(taskDetail?.deadline)}
                </span>
              </div>
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs text-[#9CA3AF]">Assignee</span>
                {taskDetail?.assignee ? (
                  <div className="flex items-center gap-1.5">
                    <Avatar
                      initials={getInitials(taskDetail.assignee.name)}
                      size="sm"
                    />
                    <span className="text-xs font-medium text-[#374151]">
                      {taskDetail.assignee.name}
                    </span>
                  </div>
                ) : (
                  <span className="text-xs text-[#9CA3AF]">Unassigned</span>
                )}
              </div>
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs text-[#9CA3AF]">Status</span>
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium"
                  style={{
                    backgroundColor: `${statusConfig.color}1A`,
                    color: statusConfig.color,
                  }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: statusConfig.color }}
                  />
                  {statusConfig.label}
                </span>
              </div>
            </div>
          </Card>

          {/* Design Details */}
          <Card className="p-4">
            <h3 className="mb-3 text-sm font-semibold text-[#080D69]">
              Design Details
            </h3>
            <div className="space-y-2.5">
              {selectedVersion && (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs text-[#9CA3AF]">Version</span>
                    <span className="text-xs font-medium text-[#374151]">
                      {versionLabel(selectedVersion.versionNumber)}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs text-[#9CA3AF]">File</span>
                    <span className="truncate text-right text-xs font-medium text-[#374151]">
                      {selectedVersion.originalName}
                    </span>
                  </div>
                  {selectedVersion.mimeType && (
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs text-[#9CA3AF]">Type</span>
                      <span className="text-xs font-medium text-[#374151]">
                        {selectedVersion.mimeType}
                      </span>
                    </div>
                  )}
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs text-[#9CA3AF]">
                      {selectedVersion.approvalStatus === "DRAFT" ? "Uploaded by" : "Submitted by"}
                    </span>
                    <span className="text-xs font-medium text-[#374151]">
                      {(selectedVersion.approvalStatus === "DRAFT"
                        ? selectedVersion.uploader
                        : selectedVersion.submitter)?.name || "—"}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs text-[#9CA3AF]">
                      {selectedVersion.approvalStatus === "DRAFT" ? "Uploaded at" : "Submitted at"}
                    </span>
                    <span className="text-xs font-medium text-[#374151]">
                      {formatDateTime(
                        selectedVersion.approvalStatus === "DRAFT"
                          ? selectedVersion.createdAt
                          : selectedVersion.submittedAt,
                      )}
                    </span>
                  </div>
                  {selectedVersion.approvalStatus !== "DRAFT" &&
                    selectedVersion.uploader &&
                    selectedVersion.uploadedBy !== selectedVersion.submittedBy && (
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs text-[#9CA3AF]">Uploaded by</span>
                        <span className="text-xs font-medium text-[#374151]">{selectedVersion.uploader.name}</span>
                      </div>
                    )}
                  {selectedVersion.decidedBy && (
                    <>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs text-[#9CA3AF]">
                          {decisionWords(selectedVersion.approvalStatus)?.by ?? "Decided by"}
                        </span>
                        <span className="flex items-center gap-1 text-xs font-medium text-[#374151]">
                          {getDecisionIcon(selectedVersion.approvalStatus)}
                          {selectedVersion.decider?.name || "—"}
                        </span>
                      </div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs text-[#9CA3AF]">
                          {decisionWords(selectedVersion.approvalStatus)?.at ?? "Decided at"}
                        </span>
                        <span className="text-xs font-medium text-[#374151]">
                          {formatDateTime(selectedVersion.decidedAt)}
                        </span>
                      </div>
                    </>
                  )}
                  {selectedVersion.decisionComment && (
                    <div className="mt-1">
                      <span className="text-xs text-[#9CA3AF]">Comment</span>
                      <div className="mt-1 rounded-lg border border-[#EEF0FA] bg-[#F6F7FB] px-3 py-2">
                        <p className="text-xs text-[#374151]">
                          &ldquo;{selectedVersion.decisionComment}&rdquo;
                        </p>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </Card>

          {/* Activity Timeline */}
          <Card className="p-4">
            <h3 className="mb-3 text-sm font-semibold text-[#080D69]">
              Activity
            </h3>
            <div className="max-h-[250px] space-y-3 overflow-y-auto">
              {deliverableActivity.length === 0 && (
                <p className="text-xs text-[#9CA3AF]">No activity yet.</p>
              )}
              {deliverableActivity.map((log) => (
                <div key={log.id} className="flex items-start gap-2.5">
                  <Avatar
                    initials={getInitials(log.actor?.name || "?")}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] text-[#374151]">
                      {formatActivityAction(log)}
                    </p>
                    {getDecisionComment(log) && (
                      <div className="mt-1 rounded-md border border-[#FECACA] bg-[#FEF2F2] px-2 py-1.5">
                        <p className="text-[10px] text-[#6B7280]">
                          &ldquo;{getDecisionComment(log)}&rdquo;
                        </p>
                      </div>
                    )}
                    <p className="mt-0.5 text-[10px] text-[#9CA3AF]">
                      {formatDistanceToNow(log.createdAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Comments */}
          {!tools.comments && (
            <Card className="p-4">
              <p className="text-[12px] text-[#6B7280]">
                This is your unsubmitted draft. Comments and review actions become available after you submit the task
                for review. Replace or remove the draft from the task page.
              </p>
            </Card>
          )}
          {tools.comments && (
          <Card className="p-4">
            <h3 className="mb-3 text-sm font-semibold text-[#080D69]">
              Comments ({annotations.length})
            </h3>
            <div className="max-h-[320px] space-y-3 overflow-y-auto">
              {annotationsLoading && (
                <div className="flex justify-center py-4">
                  <Loader2 className="h-5 w-5 animate-spin text-[#5665F8]" />
                </div>
              )}
              {!annotationsLoading && annotations.length === 0 && (
                <div className="rounded-lg border border-dashed border-[#D9DBEA] bg-[#F6F7FB] px-3 py-4 text-center">
                  <MessageSquare className="mx-auto mb-1.5 h-5 w-5 text-[#D9DBEA]" />
                  <p className="text-[11px] text-[#9CA3AF]">
                    No comments on this version yet.
                  </p>
                </div>
              )}
              {annotations.map((a, i) => {
                const isSelected = selectedAnnotationId === a.id;
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() =>
                      setSelectedAnnotationId(isSelected ? null : a.id)
                    }
                    className={`flex w-full items-start gap-2.5 rounded-lg border px-2.5 py-2 text-left transition-colors ${
                      isSelected
                        ? "border-[#030526] bg-[#EEF0FA]"
                        : "border-transparent hover:bg-[#F6F7FB]"
                    }`}
                  >
                    <Avatar
                      initials={getInitials(a.user?.name || "?")}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-medium text-[#080D69]">
                          {a.user?.name || "Unknown"}
                        </span>
                        <span className="text-[10px] text-[#9CA3AF]">
                          {formatDistanceToNow(a.createdAt)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#374151]">
                        {a.comment}
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="text-[10px] text-[#9CA3AF]">
                          Pin {i + 1} ({Math.round(a.x * 100)}%,{" "}
                          {Math.round(a.y * 100)}%)
                        </span>
                        {canDeleteAnnotation(a) && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteAnnotation(a.id);
                            }}
                            disabled={deleteAnnotationMutation.isPending}
                            className="flex items-center gap-1 text-[10px] text-[#9CA3AF] hover:text-[#EF4444] disabled:opacity-50"
                          >
                            <Trash2 className="h-2.5 w-2.5" />
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
            {commentError && (
              <div className="mt-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[11px] font-medium text-[#DC2626]">
                {commentError}
              </div>
            )}
          </Card>
          )}
        </div>
      </div>

      {/* Approve Confirmation Dialog */}
      <ApprovalConfirmDialog
        open={approveConfirmOpen}
        workName={deliverable?.name ?? "This design"}
        contributorName={selectedVersion?.submitter?.name ?? selectedVersion?.uploader?.name ?? null}
        versionLabel={selectedVersion ? versionLabel(selectedVersion.versionNumber) : null}
        loading={actionLoading}
        onCancel={() => {
          if (!actionLoading) setApproveConfirmOpen(false);
        }}
        onConfirm={(remark) => {
          void handleApprove(remark || undefined);
        }}
      />

      {/* Reject Modal */}
      <DecisionModal
        open={rejectModalOpen}
        title="Reject Design"
        actionLabel="Reject"
        actionColor="#EF4444"
        loading={actionLoading}
        onConfirm={handleReject}
        onClose={() => {
          if (!actionLoading) setRejectModalOpen(false);
        }}
      />

      {/* Request Changes Modal */}
      <DecisionModal
        open={changesModalOpen}
        title="Request Changes"
        actionLabel="Request Changes"
        actionColor="#F59E0B"
        loading={actionLoading}
        onConfirm={handleRequestChanges}
        onClose={() => {
          if (!actionLoading) setChangesModalOpen(false);
        }}
      />
    </div>
  );
}
