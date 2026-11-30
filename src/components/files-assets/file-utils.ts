import { File, FileText, Image, Sheet } from "lucide-react";
import { BASE_URL, apiEndpointOf, authFetch, getAccessToken } from "@/lib/utils";
import type { FileCategory } from "@/types/files-assets";

/** Helpers shared by the Files & Assets page and its project-file and search panels. */

export function formatFileSize(bytes: number | null): string {
  if (bytes === null || bytes === undefined) return "—";
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${Number.parseFloat((bytes / k ** i).toFixed(1))} ${sizes[i]}`;
}

export function getFileIcon(category: FileCategory) {
  switch (category) {
    case "image":
      return Image;
    case "document":
      return FileText;
    case "spreadsheet":
      return Sheet;
    default:
      return File;
  }
}

const DOCUMENT_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
  "text/markdown",
]);
const SPREADSHEET_TYPES = new Set([
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/csv",
]);

/** Same grouping as the backend's classifyMime. */
export function categoryOf(mimeType: string | null): FileCategory {
  if (!mimeType) return "other";
  if (mimeType.startsWith("image/")) return "image";
  if (DOCUMENT_TYPES.has(mimeType)) return "document";
  if (SPREADSHEET_TYPES.has(mimeType)) return "spreadsheet";
  return "other";
}

export function isImageType(mimeType: string | null): boolean {
  return !!mimeType && mimeType.startsWith("image/");
}

export function isPdfType(mimeType: string | null): boolean {
  return mimeType === "application/pdf";
}

export function timeAgo(date: string): string {
  const now = new Date();
  const then = new Date(date);
  const seconds = Math.floor((now.getTime() - then.getTime()) / 1000);

  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;
  return then.toLocaleDateString();
}

export function absoluteFileUrl(url: string): string {
  return url.startsWith("http") ? url : `${BASE_URL.replace("/api", "")}${url}`;
}

export async function authenticatedDownload(url: string, filename: string) {
  // Our own download routes renew an expired sign-in like every other request.
  const endpoint = apiEndpointOf(url);
  const res = endpoint
    ? await authFetch(endpoint)
    : await fetch(absoluteFileUrl(url), {
        headers: { Authorization: `Bearer ${getAccessToken()}` },
      });
  if (!res.ok) throw new Error(`Download failed: ${res.status}`);
  const blob = await res.blob();
  const blobUrl = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = blobUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(blobUrl);
}

/** Error text from an API error body or an Error. */
export function errorText(err: unknown, fallback: string): string {
  if (err && typeof err === "object" && "message" in err) {
    const message = String((err as { message: unknown }).message);
    if (message) return message;
  }
  return fallback;
}
