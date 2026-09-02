"use client";

import {
  Archive,
  Download,
  FileText,
  Film,
  Image,
  Loader2,
  Music,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useState } from "react";
import BlobImage from "@/components/ui/BlobImage";
import Card from "@/components/ui/Card";
import {
  useDeleteAttachment,
  useUploadAttachment,
} from "@/hooks/use-task-review";
import type { TaskAttachmentItem, TaskReviewPermissions } from "@/types/task";
import { BASE_URL, getAccessToken } from "@/lib/utils";

function getErrorMessage(err: unknown): string {
  const e = err as { message?: string; errors?: string[] } | null;
  return (
    e?.message || e?.errors?.[0] || "Something went wrong. Please try again."
  );
}

function fileIcon(mime: string | null) {
  if (!mime) return <FileText className="h-4 w-4 text-[#EF4444]" />;
  if (mime.startsWith("image/"))
    return <Image className="h-4 w-4 text-[#3B82F6]" />;
  if (mime.startsWith("video/"))
    return <Film className="h-4 w-4 text-[#8B5CF6]" />;
  if (mime.startsWith("audio/"))
    return <Music className="h-4 w-4 text-[#F59E0B]" />;
  if (mime.includes("zip") || mime.includes("archive"))
    return <Archive className="h-4 w-4 text-[#F59E0B]" />;
  return <FileText className="h-4 w-4 text-[#EF4444]" />;
}

function formatSize(bytes: number | null): string {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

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

function isPreviewableMime(mime: string | null): boolean {
  return !!mime && (mime.startsWith("image/") || mime === "application/pdf");
}

export default function AttachmentsCard({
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
      setError("Please choose a file to upload.");
      return;
    }
    setError(null);
    uploadMutation.mutate(
      { file: selectedFile, attachmentType: "FILE" },
      {
        onSuccess: () => {
          setModalOpen(false);
          setSelectedFile(null);
        },
        onError: (err) => setError(getErrorMessage(err)),
      },
    );
  }

  return (
    <>
      <Card className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#080D69]">Attachments</h3>
          {permissions.canUpload && (
            <button
              type="button"
              onClick={openModal}
              className="flex items-center gap-1 text-[11px] font-medium text-[#5F6799] hover:text-[#030526] transition-colors"
            >
              <Plus className="h-3 w-3" />
              Add Attachment
            </button>
          )}
        </div>
        {error && (
          <div className="mb-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[12px] font-medium text-[#DC2626]">
            {error}
          </div>
        )}
        <div className="space-y-2">
          {attachments.length === 0 && (
            <p className="text-xs text-[#9CA3AF]">No attachments yet.</p>
          )}
          {attachments.map((att) => (
            <div
              key={att.id}
              className="flex flex-col gap-2 rounded-lg border border-[#E5E7EB]"
            >
              {att.mimeType?.startsWith("image/") && att.url && (
                <div className="overflow-hidden rounded-t-lg bg-[#F6F7FB]">
                  <BlobImage
                    src={att.url}
                    alt={att.originalName}
                    className="max-h-40 w-full object-contain"
                    fallbackClassName="flex h-20 w-full items-center justify-center bg-[#F6F7FB]"
                  />
                </div>
              )}
              <div className="flex items-center gap-3 px-3 py-2">
                {fileIcon(att.mimeType)}
                <div className="flex-1 min-w-0">
                  <p className="truncate text-[12px] font-medium text-[#374151]">
                    {att.originalName}
                  </p>
                  <p className="text-[10px] text-[#9CA3AF]">
                    {formatSize(att.fileSize)}
                  </p>
                </div>
                {att.url && (
                  <button
                    type="button"
                    onClick={() => {
                      const url = att.url!;
                      if (isApiUrl(url)) {
                        authenticatedDownload(url, att.originalName);
                      } else {
                        const a = document.createElement("a");
                        a.href = url;
                        a.download = att.originalName;
                        a.click();
                      }
                    }}
                    title="Download"
                    className="flex h-7 w-7 items-center justify-center rounded-md text-[#5F6799] hover:bg-gray-100 transition-colors"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </button>
                )}
                {permissions.canUpload && (
                  <button
                    type="button"
                    onClick={() => deleteMutation.mutate(att.id)}
                    disabled={deleteMutation.isPending}
                    title="Delete attachment"
                    className="flex h-7 w-7 items-center justify-center rounded-md text-[#EF4444] hover:bg-red-50 disabled:opacity-50 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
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
              <h3 className="text-lg font-bold text-[#111827]">
                Add Attachment
              </h3>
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
                Upload File
              </span>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#D9DBEA] px-3 py-6 text-[13px] text-[#5F6799] transition-colors hover:border-[#5665F8] hover:text-[#5665F8]">
                <Upload className="h-4 w-4" />
                {selectedFile ? selectedFile.name : "Click to choose a file"}
                <input
                  type="file"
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
                className="inline-flex h-[38px] items-center rounded-lg border border-[#D8DCE8] bg-white px-5 text-[13px] font-medium text-[#5F6799] transition-colors hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={upload}
                disabled={uploadMutation.isPending || !selectedFile}
                className="inline-flex h-[38px] items-center gap-2 rounded-lg bg-[#030526] px-5 text-[13px] font-medium text-white transition-colors hover:bg-[#0a0f3a] disabled:opacity-50"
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
    </>
  );
}
