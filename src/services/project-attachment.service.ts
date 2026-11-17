import type { ApiResponse } from "@/lib/api";
import { authFetch } from "@/lib/utils";

export interface ProjectAttachmentItem {
  id: string;
  originalName: string;
  mimeType: string | null;
  fileSize: number | null;
  url: string;
  uploadedBy: number;
  uploader: { id: number; name: string | null; email: string | null; avatar: string | null } | null;
  createdAt: string;
}

export async function getProjectAttachments(projectId: string): Promise<ProjectAttachmentItem[]> {
  const res = await authFetch(`/projects/${projectId}/attachments`);
  const json: ApiResponse<ProjectAttachmentItem[]> = await res.json();
  if (!res.ok) throw json;
  return json.data ?? [];
}

export async function uploadProjectAttachment(
  projectId: string,
  file: File,
): Promise<ProjectAttachmentItem> {
  const formData = new FormData();
  formData.append("file", file);
  const res = await authFetch(`/projects/${projectId}/attachments`, {
    method: "POST",
    body: formData,
  });
  const json: ApiResponse<ProjectAttachmentItem> = await res.json();
  if (!res.ok || !json.data) throw json;
  return json.data;
}

export async function deleteProjectAttachment(
  projectId: string,
  attachmentId: string,
): Promise<void> {
  const res = await authFetch(`/projects/${projectId}/attachments/${attachmentId}`, {
    method: "DELETE",
  });
  const json: ApiResponse<null> = await res.json();
  if (!res.ok) throw json;
}
