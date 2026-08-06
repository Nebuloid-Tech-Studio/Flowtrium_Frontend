"use client";

import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import Card from "@/components/ui/Card";
import {
  useDeleteAttachment,
  useUploadAttachment,
} from "@/hooks/use-task-review";
import type { TaskAttachmentItem, TaskReviewPermissions } from "@/types/task";

function getErrorMessage(err: unknown): string {
  const e = err as { message?: string; errors?: string[] } | null;
  return (
    e?.message || e?.errors?.[0] || "Something went wrong. Please try again."
  );
}

function formatDate(d: string): string {
  return new Date(d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function DesignPreviewCard({
  attachments,
  taskId,
  permissions,
}: {
  attachments: TaskAttachmentItem[];
  taskId: string;
  permissions: TaskReviewPermissions;
}) {
  const uploadMutation = useUploadAttachment(taskId);
  const deleteMutation = useDeleteAttachment(taskId);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const previewable = attachments.filter(
    (a) => a.url && a.mimeType?.startsWith("image/"),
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

  function openModal() {
    setSelectedFile(null);
    setError(null);
    setModalOpen(true);
  }

  function closeModal() {
    if (uploadMutation.isPending) return;
    setModalOpen(false);
    setError(null);
  }

  function upload() {
    if (!selectedFile) {
      setError("Please choose an image to upload.");
      return;
    }
    setError(null);
    uploadMutation.mutate(
      { file: selectedFile, attachmentType: "DESIGN" },
      {
        onSuccess: () => {
          setModalOpen(false);
          setSelectedFile(null);
        },
        onError: (err) => setError(getErrorMessage(err)),
      },
    );
  }

  const active = lightboxIndex !== null ? previewable[lightboxIndex] : null;

  return (
    <>
      <Card className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#080D69]">
            Design Previews
          </h3>
          {permissions.canUpload && (
            <button
              type="button"
              onClick={openModal}
              className="flex items-center gap-1 rounded-lg bg-[#5665F8] px-3 py-1.5 text-[11px] font-medium text-white hover:bg-[#4754e6] transition-colors"
            >
              <Plus className="h-3 w-3" />
              Add Design
            </button>
          )}
        </div>
        {error && (
          <div className="mb-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[12px] font-medium text-[#DC2626]">
            {error}
          </div>
        )}
        {attachments.length === 0 ? (
          <p className="text-xs text-[#9CA3AF]">No design previews yet.</p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {attachments.map((att) => {
              return (
                <div
                  key={att.id}
                  className="group relative overflow-hidden rounded-lg border border-[#E5E7EB]"
                >
                  {att.url && att.mimeType?.startsWith("image/") ? (
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex(
                          previewable.findIndex((p) => p.id === att.id),
                        )
                      }
                      className="block aspect-video w-full bg-[#F6F7FB]"
                    >
                      {/* biome-ignore lint/performance/noImgElement: images are served from the backend as ambient URLs, not Next-managed assets */}
                      <img
                        src={att.url}
                        alt={att.originalName}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ) : (
                    <div className="aspect-video flex items-center justify-center bg-[#F6F7FB]">
                      <span className="text-xs text-[#9CA3AF]">
                        {att.originalName}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between px-3 py-2">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-medium text-[#374151]">
                        {att.originalName}
                      </p>
                      <p className="text-[10px] text-[#9CA3AF]">
                        {formatDate(att.createdAt)}
                      </p>
                    </div>
                    {att.url && (
                      <a
                        href={att.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Open"
                        className="flex h-7 w-7 items-center justify-center rounded-md text-[#5F6799] hover:bg-gray-100 transition-colors"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {permissions.canUpload && (
                      <button
                        type="button"
                        onClick={() => deleteMutation.mutate(att.id)}
                        disabled={deleteMutation.isPending}
                        title="Delete design"
                        className="flex h-7 w-7 items-center justify-center rounded-md text-[#EF4444] hover:bg-red-50 disabled:opacity-50 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <button
            type="button"
            className="absolute inset-0 h-full w-full bg-black/50 backdrop-blur-sm"
            onClick={closeModal}
            aria-label="Close modal"
          />
          <div
            role="dialog"
            aria-modal="true"
            className="relative flex w-[480px] flex-col rounded-2xl bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-150"
          >
            <div className="flex items-center justify-between px-6 pt-6">
              <h3 className="text-lg font-bold text-[#111827]">Add Design</h3>
              <button
                type="button"
                onClick={closeModal}
                disabled={uploadMutation.isPending}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#6B7280] transition-colors hover:bg-gray-50 disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="px-6 py-5">
              <span className="mb-1 block text-[13px] font-medium text-[#374151]">
                Image Upload
              </span>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#D9DBEA] px-3 py-6 text-[13px] text-[#5F6799] transition-colors hover:border-[#5665F8] hover:text-[#5665F8]">
                <Upload className="h-4 w-4" />
                {selectedFile ? selectedFile.name : "Click to choose an image"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                />
              </label>
              {error && (
                <div className="mt-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] font-medium text-[#DC2626]">
                  {error}
                </div>
              )}
            </div>
            <div className="flex items-center justify-end gap-3 px-6 py-5">
              <button
                type="button"
                onClick={closeModal}
                disabled={uploadMutation.isPending}
                className="inline-flex h-10 items-center rounded-[10px] border border-[#D8DCE8] bg-white px-[18px] text-[14px] font-medium text-[#5F6799] transition-colors hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={upload}
                disabled={uploadMutation.isPending || !selectedFile}
                className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-[#5665F8] px-[18px] text-[14px] font-medium text-white transition-colors hover:bg-[#4754e6] disabled:opacity-50"
              >
                {uploadMutation.isPending && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                {uploadMutation.isPending ? "Uploading..." : "Upload"}
              </button>
            </div>
          </div>
        </div>
      )}

      {active && lightboxIndex !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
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
            {active.url && (
              // biome-ignore lint/performance/noImgElement: lightbox renders ambient backend images
              <img
                src={active.url}
                alt={active.originalName}
                className="max-h-[85vh] max-w-[90vw] rounded-lg object-contain"
              />
            )}
            <figcaption className="mt-2 text-center text-[13px] text-white">
              {active.originalName} ({lightboxIndex + 1}/{previewable.length})
            </figcaption>
          </figure>
        </div>
      )}
    </>
  );
}
