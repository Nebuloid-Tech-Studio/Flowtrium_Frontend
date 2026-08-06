"use client";

import {
  Check,
  Copy,
  ExternalLink,
  Loader2,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";
import Card from "@/components/ui/Card";
import { useCreateLink, useDeleteAttachment } from "@/hooks/use-task-review";
import type { TaskAttachmentItem, TaskReviewPermissions } from "@/types/task";

function getErrorMessage(err: unknown): string {
  const e = err as { message?: string; errors?: string[] } | null;
  return (
    e?.message || e?.errors?.[0] || "Something went wrong. Please try again."
  );
}

function normalizeUrl(input: string): string {
  const value = input.trim();
  if (/^https?:\/\//i.test(value)) return value;
  return `https://${value}`;
}

function isValidUrl(input: string): boolean {
  const url = normalizeUrl(input);
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export default function LiveLinksCard({
  attachments,
  taskId,
  permissions,
}: {
  attachments: TaskAttachmentItem[];
  taskId: string;
  permissions: TaskReviewPermissions;
}) {
  const createMutation = useCreateLink(taskId);
  const deleteMutation = useDeleteAttachment(taskId);
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  function openModal() {
    setTitle("");
    setUrl("");
    setError(null);
    setModalOpen(true);
  }

  function closeModal() {
    if (createMutation.isPending) return;
    setModalOpen(false);
    setError(null);
  }

  function save() {
    if (!title.trim()) {
      setError("Title is required.");
      return;
    }
    if (!isValidUrl(url)) {
      setError("Please enter a valid link (e.g. https://example.com).");
      return;
    }
    setError(null);
    createMutation.mutate(
      { title: title.trim(), url: normalizeUrl(url) },
      {
        onSuccess: () => {
          setModalOpen(false);
          setTitle("");
          setUrl("");
        },
        onError: (err) => setError(getErrorMessage(err)),
      },
    );
  }

  async function copyLink(att: TaskAttachmentItem) {
    if (!att.url) return;
    try {
      await navigator.clipboard.writeText(att.url);
      setCopiedId(att.id);
      setTimeout(() => setCopiedId((id) => (id === att.id ? null : id)), 1500);
    } catch {
      setError("Could not copy the link.");
    }
  }

  return (
    <>
      <Card className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#080D69]">Live Links</h3>
          {permissions.canUpload && (
            <button
              type="button"
              onClick={openModal}
              className="flex items-center gap-1 rounded-lg bg-[#5665F8] px-3 py-1.5 text-[11px] font-medium text-white hover:bg-[#4754e6] transition-colors"
            >
              <Plus className="h-3 w-3" />
              Add Links
            </button>
          )}
        </div>
        {error && (
          <div className="mb-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[12px] font-medium text-[#DC2626]">
            {error}
          </div>
        )}
        {attachments.length === 0 ? (
          <p className="text-xs text-[#9CA3AF]">No live links yet.</p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {attachments.map((att) => (
              <div
                key={att.id}
                className="flex items-center gap-3 rounded-lg border border-[#E5E7EB] px-4 py-3"
              >
                <span className="text-xl">🔗</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px] font-medium text-[#374151]">
                    {att.originalName}
                  </p>
                  <p className="truncate text-[10px] text-[#9CA3AF]">
                    {att.url}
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
                {att.url && (
                  <button
                    type="button"
                    onClick={() => copyLink(att)}
                    title="Copy link"
                    className="flex h-7 w-7 items-center justify-center rounded-md text-[#5F6799] hover:bg-gray-100 transition-colors"
                  >
                    {copiedId === att.id ? (
                      <Check className="h-3.5 w-3.5 text-[#22C55E]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                )}
                {permissions.canUpload && (
                  <button
                    type="button"
                    onClick={() => deleteMutation.mutate(att.id)}
                    disabled={deleteMutation.isPending}
                    title="Delete link"
                    className="flex h-7 w-7 items-center justify-center rounded-md text-[#EF4444] hover:bg-red-50 disabled:opacity-50 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ))}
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
              <h3 className="text-lg font-bold text-[#111827]">Add Link</h3>
              <button
                type="button"
                onClick={closeModal}
                disabled={createMutation.isPending}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#6B7280] transition-colors hover:bg-gray-50 disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4 px-6 py-5">
              <div>
                <label
                  htmlFor="live-link-title"
                  className="mb-1 block text-[13px] font-medium text-[#374151]"
                >
                  Title
                </label>
                <input
                  id="live-link-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Figma design"
                  className="w-full rounded-lg border border-[#D9DBEA] px-3 py-2 text-[14px] outline-none focus:border-[#5665F8]"
                />
              </div>
              <div>
                <label
                  htmlFor="live-link-url"
                  className="mb-1 block text-[13px] font-medium text-[#374151]"
                >
                  URL
                </label>
                <input
                  id="live-link-url"
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="w-full rounded-lg border border-[#D9DBEA] px-3 py-2 text-[14px] outline-none focus:border-[#5665F8]"
                />
              </div>
              {error && (
                <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] font-medium text-[#DC2626]">
                  {error}
                </div>
              )}
            </div>
            <div className="flex items-center justify-end gap-3 px-6 py-5">
              <button
                type="button"
                onClick={closeModal}
                disabled={createMutation.isPending}
                className="inline-flex h-10 items-center rounded-[10px] border border-[#D8DCE8] bg-white px-[18px] text-[14px] font-medium text-[#5F6799] transition-colors hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={save}
                disabled={createMutation.isPending}
                className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-[#5665F8] px-[18px] text-[14px] font-medium text-white transition-colors hover:bg-[#4754e6] disabled:opacity-50"
              >
                {createMutation.isPending && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                {createMutation.isPending ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
