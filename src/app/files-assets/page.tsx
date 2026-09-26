"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronRight as ChevronRightIcon,
  FileText,
  Folder,
  FolderOpen,
  Image,
  Search,
  Sheet,
  Download,
  X,
  File,
  AlertTriangle,
  Clock,
} from "lucide-react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/navigation/PageHeader";
import {
  getAssetProjects,
  getAssetTasks,
  getAssetFiles,
} from "@/services/files-assets.service";
import { useBlobPreview } from "@/hooks/use-blob-preview";
import { BASE_URL, getAccessToken } from "@/lib/utils";
import type {
  AssetProject,
  AssetTask,
  AssetFile,
  FileCategory,
} from "@/types/files-assets";

type NavLevel = "projects" | "tasks" | "files";

function formatFileSize(bytes: number | null): string {
  if (bytes === null || bytes === undefined) return "—";
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${Number.parseFloat((bytes / k ** i).toFixed(1))} ${sizes[i]}`;
}

function getFileIcon(category: FileCategory) {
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

function isImageType(mimeType: string | null): boolean {
  return !!mimeType && mimeType.startsWith("image/");
}

function isPdfType(mimeType: string | null): boolean {
  return mimeType === "application/pdf";
}

function timeAgo(date: string): string {
  const now = new Date();
  const then = new Date(date);
  const seconds = Math.floor((now.getTime() - then.getTime()) / 1000);

  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;
  return then.toLocaleDateString();
}

async function authenticatedDownload(url: string, filename: string) {
  const absoluteUrl = url.startsWith("http")
    ? url
    : `${BASE_URL.replace("/api", "")}${url}`;
  const res = await fetch(absoluteUrl, {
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

function PdfPreview({ url }: { url: string }) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const blobUrlRef = useRef<string | null>(null);

  useEffect(() => {
    const absoluteUrl = url.startsWith("http")
      ? url
      : `${BASE_URL.replace("/api", "")}${url}`;
    const controller = new AbortController();

    fetch(absoluteUrl, {
      headers: { Authorization: `Bearer ${getAccessToken()}` },
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.blob();
      })
      .then((blob) => {
        if (!controller.signal.aborted) {
          const newBlobUrl = URL.createObjectURL(blob);
          blobUrlRef.current = newBlobUrl;
          setBlobUrl(newBlobUrl);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError(true);
          setLoading(false);
        }
      });

    return () => {
      controller.abort();
      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
    };
  }, [url]);

  if (error) {
    return (
      <div className="flex flex-col items-center gap-2 text-[#9CA3AF]">
        <AlertTriangle className="h-8 w-8" />
        <span className="text-xs">Unable to load PDF preview</span>
      </div>
    );
  }

  if (loading || !blobUrl) {
    return (
      <div className="flex items-center gap-2 text-sm text-[#9CA3AF]">
        <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#5665F8] border-t-transparent" />
        Loading PDF...
      </div>
    );
  }

  return (
    <iframe
      src={blobUrl}
      className="h-[500px] w-full rounded-lg border border-[#D9DBEA]"
      title="PDF Preview"
    />
  );
}

function FilePreviewModal({
  file,
  onClose,
}: {
  file: AssetFile;
  onClose: () => void;
}) {
  const { blobUrl, loading, error } = useBlobPreview(
    isImageType(file.mimeType) ? file.downloadUrl : null,
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleDownload = useCallback(async () => {
    if (!file.downloadUrl) return;
    try {
      await authenticatedDownload(file.downloadUrl, file.originalName);
    } catch {
      const url = file.downloadUrl.startsWith("http")
        ? file.downloadUrl
        : `${BASE_URL.replace("/api", "")}${file.downloadUrl}`;
      window.open(url, "_blank");
    }
  }, [file.downloadUrl, file.originalName]);

  const Icon = getFileIcon(file.category);
  const canPreviewImage = isImageType(file.mimeType);
  const canPreviewPdf = isPdfType(file.mimeType);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      onClick={onClose}
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={`Preview ${file.originalName}`}
    >
      <div
        className="relative max-h-[85vh] w-full max-w-3xl overflow-hidden rounded-xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
        role="document"
      >
        <div className="flex items-center justify-between border-b border-[#D9DBEA] px-6 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F6F7FB]">
              <Icon className="h-4 w-4 text-[#5665F8]" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-[#080D69]">
                {file.originalName}
              </p>
              <p className="text-xs text-[#9CA3AF]">
                {file.category.charAt(0).toUpperCase() + file.category.slice(1)}{" "}
                · {formatFileSize(file.fileSize)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {file.downloadUrl && (
              <Button variant="outline" size="sm" onClick={handleDownload}>
                <Download className="mr-1.5 h-3.5 w-3.5" />
                Download
              </Button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-[#9CA3AF] hover:bg-gray-100 hover:text-[#080D69]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-4 p-6">
          <div className="min-h-[200px] rounded-lg border border-[#D9DBEA] bg-[#F6F7FB] flex items-center justify-center overflow-hidden">
            {canPreviewImage && file.downloadUrl ? (
              loading ? (
                <div className="flex items-center gap-2 text-sm text-[#9CA3AF]">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#5665F8] border-t-transparent" />
                  Loading preview...
                </div>
              ) : error ? (
                <div className="flex flex-col items-center gap-2 text-[#9CA3AF]">
                  <AlertTriangle className="h-6 w-6" />
                  <span className="text-xs">Unable to load preview</span>
                </div>
              ) : blobUrl ? (
                <img
                  src={blobUrl}
                  alt={file.originalName}
                  className="max-h-[400px] w-full object-contain"
                />
              ) : null
            ) : canPreviewPdf && file.downloadUrl ? (
              <PdfPreview url={file.downloadUrl} />
            ) : (
              <div className="flex flex-col items-center gap-2 text-[#9CA3AF]">
                <Icon className="h-10 w-10" />
                <span className="text-xs">
                  Preview not available for this file type
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-[#9CA3AF]">Uploaded by</span>
              <p className="font-medium text-[#080D69]">
                {file.uploader?.name || "Unknown"}
              </p>
            </div>
            <div>
              <span className="text-[#9CA3AF]">Date</span>
              <p className="font-medium text-[#080D69]">
                {new Date(file.createdAt).toLocaleDateString()}
              </p>
            </div>
            {file.source === "deliverable_version" && file.deliverableName && (
              <div>
                <span className="text-[#9CA3AF]">Deliverable</span>
                <p className="font-medium text-[#080D69]">
                  {file.deliverableName}
                  {file.versionNumber ? ` v${file.versionNumber}` : ""}
                </p>
              </div>
            )}
            <div>
              <span className="text-[#9CA3AF]">Source</span>
              <p className="font-medium text-[#080D69]">
                {file.source === "attachment" ? "Attachment" : "Deliverable"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function FilesAssetsPage() {
  const [navLevel, setNavLevel] = useState<NavLevel>("projects");
  const [selectedProject, setSelectedProject] = useState<AssetProject | null>(
    null,
  );
  const [selectedTask, setSelectedTask] = useState<AssetTask | null>(null);

  const [projects, setProjects] = useState<AssetProject[]>([]);
  const [tasks, setTasks] = useState<AssetTask[]>([]);
  const [files, setFiles] = useState<AssetFile[]>([]);
  const [organizationName, setOrganizationName] = useState("");

  const [isLoadingProjects, setIsLoadingProjects] = useState(true);
  const [isLoadingTasks, setIsLoadingTasks] = useState(false);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [searchInput, setSearchInput] = useState("");
  const [selectedFile, setSelectedFile] = useState<AssetFile | null>(null);

  const fetchProjects = useCallback(async () => {
    setIsLoadingProjects(true);
    setError(null);
    try {
      const res = await getAssetProjects();
      if (res.success && res.data) {
        setProjects(res.data.projects);
        setOrganizationName(res.data.organizationName || "");
      }
    } catch (err: unknown) {
      const message =
        err && typeof err === "object" && "message" in err
          ? String((err as { message: unknown }).message)
          : "Failed to load projects";
      setError(message);
    } finally {
      setIsLoadingProjects(false);
    }
  }, []);

  const fetchTasks = useCallback(async (projectId: string) => {
    setIsLoadingTasks(true);
    setError(null);
    try {
      const res = await getAssetTasks(projectId);
      if (res.success && res.data) {
        setTasks(res.data.tasks);
      }
    } catch (err: unknown) {
      const message =
        err && typeof err === "object" && "message" in err
          ? String((err as { message: unknown }).message)
          : "Failed to load tasks";
      setError(message);
    } finally {
      setIsLoadingTasks(false);
    }
  }, []);

  const fetchFiles = useCallback(async (taskId: string) => {
    setIsLoadingFiles(true);
    setError(null);
    try {
      const res = await getAssetFiles(taskId);
      if (res.success && res.data) {
        setFiles(res.data.files);
      }
    } catch (err: unknown) {
      const message =
        err && typeof err === "object" && "message" in err
          ? String((err as { message: unknown }).message)
          : "Failed to load files";
      setError(message);
    } finally {
      setIsLoadingFiles(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleProjectClick = useCallback(
    (project: AssetProject) => {
      setSelectedProject(project);
      setNavLevel("tasks");
      setSelectedTask(null);
      setFiles([]);
      fetchTasks(project.id);
    },
    [fetchTasks],
  );

  const handleTaskClick = useCallback(
    (task: AssetTask) => {
      setSelectedTask(task);
      setNavLevel("files");
      fetchFiles(task.id);
    },
    [fetchFiles],
  );

  const handleBackToProjects = useCallback(() => {
    setNavLevel("projects");
    setSelectedProject(null);
    setSelectedTask(null);
    setTasks([]);
    setFiles([]);
  }, []);

  const handleBackToTasks = useCallback(() => {
    setNavLevel("tasks");
    setSelectedTask(null);
    setFiles([]);
    if (selectedProject) {
      fetchTasks(selectedProject.id);
    }
  }, [selectedProject, fetchTasks]);

  const filteredProjects = projects.filter((p) =>
    searchInput
      ? p.name.toLowerCase().includes(searchInput.toLowerCase())
      : true,
  );

  const filteredTasks = tasks.filter((t) =>
    searchInput
      ? t.title.toLowerCase().includes(searchInput.toLowerCase())
      : true,
  );

  const filteredFiles = files.filter((f) =>
    searchInput
      ? f.originalName.toLowerCase().includes(searchInput.toLowerCase())
      : true,
  );

  const handleSearchSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
  }, []);

  const handleClearSearch = useCallback(() => {
    setSearchInput("");
  }, []);

  return (
    <div className="space-y-5">
      {/* Header */}
      <PageHeader
        title="Files & Assets"
        subtitle={
          organizationName
            ? `${organizationName} — Browse files organized by project and task`
            : "Store, organize and share files securely with your team."
        }
      />

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm">
        <button
          type="button"
          onClick={handleBackToProjects}
          className={`font-medium transition-colors ${
            navLevel === "projects"
              ? "text-[#080D69]"
              : "text-[#5665F8] hover:underline"
          }`}
        >
          Projects
        </button>
        {selectedProject && (
          <>
            <ChevronRightIcon className="h-3.5 w-3.5 text-[#9CA3AF]" />
            <button
              type="button"
              onClick={handleBackToTasks}
              className={`font-medium transition-colors ${
                navLevel === "tasks"
                  ? "text-[#080D69]"
                  : "text-[#5665F8] hover:underline"
              }`}
            >
              {selectedProject.name}
            </button>
          </>
        )}
        {selectedTask && (
          <>
            <ChevronRightIcon className="h-3.5 w-3.5 text-[#9CA3AF]" />
            <span className="font-medium text-[#080D69]">
              {selectedTask.title}
            </span>
          </>
        )}
      </div>

      {/* Search */}
      <div className="flex items-center gap-3">
        <form onSubmit={handleSearchSubmit} className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
          <input
            type="text"
            placeholder={`Search ${navLevel}...`}
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="h-[38px] w-[250px] rounded-lg border border-[#D9DBEA] bg-white pl-9 pr-8 text-sm text-[#080D69] placeholder-[#9CA3AF] outline-none focus:border-[#5665F8] focus:ring-1 focus:ring-[#5665F8]"
          />
          {searchInput && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#9CA3AF] hover:text-[#080D69]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </form>
      </div>

      {/* Projects Level */}
      {navLevel === "projects" && (
        <>
          {isLoadingProjects ? (
            <div className="grid grid-cols-4 gap-4">
              {Array.from({ length: 8 }, (_, i) => (
                <div
                  key={`skeleton-${i}`}
                  className="h-[160px] animate-pulse rounded-xl border border-[#D9DBEA] bg-gray-50"
                />
              ))}
            </div>
          ) : error ? (
            <Card className="flex flex-col items-center justify-center gap-3 px-4 py-16 text-center">
              <p className="text-[13px] font-medium text-[#080D69]">{error}</p>
              <Button
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={fetchProjects}
              >
                Retry
              </Button>
            </Card>
          ) : filteredProjects.length === 0 ? (
            <Card className="flex flex-col items-center justify-center gap-3 px-4 py-16 text-center">
              <Folder className="h-10 w-10 text-[#D9DBEA]" />
              <p className="text-[13px] font-medium text-[#080D69]">
                No projects found
              </p>
              <p className="text-xs text-[#9CA3AF]">
                Create projects to organize your files
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-4 gap-4">
              {filteredProjects.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => handleProjectClick(project)}
                  className="flex flex-col rounded-xl border border-[#D9DBEA] bg-white p-4 text-left transition-all hover:border-[#5665F8] hover:shadow-md"
                >
                  <div className="mb-3 flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#5665F81A]">
                      <Folder className="h-5 w-5 text-[#5665F8]" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#080D69]">
                        {project.name}
                      </p>
                      <p className="text-xs text-[#9CA3AF]">
                        {project.taskCount} task
                        {project.taskCount !== 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-[#5F6799]">
                    <div className="flex items-center gap-1.5">
                      <File className="h-3.5 w-3.5" />
                      <span className="font-medium">{project.fileCount}</span>
                      <span>Files</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <FileText className="h-3.5 w-3.5" />
                      <span className="font-medium">
                        {project.documentCount}
                      </span>
                      <span>Docs</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Image className="h-3.5 w-3.5" />
                      <span className="font-medium">{project.imageCount}</span>
                      <span>Images</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {/* Tasks Level */}
      {navLevel === "tasks" && (
        <>
          {isLoadingTasks ? (
            <div className="grid grid-cols-3 gap-4">
              {Array.from({ length: 6 }, (_, i) => (
                <div
                  key={`skeleton-${i}`}
                  className="h-[120px] animate-pulse rounded-xl border border-[#D9DBEA] bg-gray-50"
                />
              ))}
            </div>
          ) : error ? (
            <Card className="flex flex-col items-center justify-center gap-3 px-4 py-16 text-center">
              <p className="text-[13px] font-medium text-[#080D69]">{error}</p>
              <Button
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={() =>
                  selectedProject && fetchTasks(selectedProject.id)
                }
              >
                Retry
              </Button>
            </Card>
          ) : filteredTasks.length === 0 ? (
            <Card className="flex flex-col items-center justify-center gap-3 px-4 py-16 text-center">
              <Folder className="h-10 w-10 text-[#D9DBEA]" />
              <p className="text-[13px] font-medium text-[#080D69]">
                No tasks found
              </p>
              <p className="text-xs text-[#9CA3AF]">
                {searchInput
                  ? "No tasks match your search"
                  : "Create tasks in this project to organize files"}
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-3 gap-4">
              {filteredTasks.map((task) => (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => handleTaskClick(task)}
                  className="flex flex-col rounded-xl border border-[#D9DBEA] bg-white p-4 text-left transition-all hover:border-[#5665F8] hover:shadow-md"
                >
                  <div className="mb-2 flex items-center gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                        task.taskType === "SUBTASK"
                          ? "bg-[#F59E0B1A]"
                          : "bg-[#5665F81A]"
                      }`}
                    >
                      {task.taskType === "SUBTASK" ? (
                        <FolderOpen className="h-5 w-5 text-[#F59E0B]" />
                      ) : (
                        <Folder className="h-5 w-5 text-[#5665F8]" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#080D69]">
                        {task.title}
                      </p>
                      <div className="flex items-center gap-2">
                        {task.status && (
                          <span
                            className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium"
                            style={{
                              backgroundColor: task.statusColor
                                ? `${task.statusColor}1A`
                                : "#F6F7FB",
                              color: task.statusColor || "#5F6799",
                            }}
                          >
                            {task.status}
                          </span>
                        )}
                        {task.deadline && (
                          <span className="flex items-center gap-1 text-[10px] text-[#9CA3AF]">
                            <Clock className="h-3 w-3" />
                            {new Date(task.deadline).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-[#5F6799]">
                    <div className="flex items-center gap-1.5">
                      <File className="h-3.5 w-3.5" />
                      <span className="font-medium">{task.fileCount}</span>
                      <span>Files</span>
                    </div>
                    {task.subtaskCount > 0 && (
                      <div className="flex items-center gap-1.5">
                        <FolderOpen className="h-3.5 w-3.5" />
                        <span className="font-medium">{task.subtaskCount}</span>
                        <span>Subtasks</span>
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {/* Files Level */}
      {navLevel === "files" && (
        <>
          {isLoadingFiles ? (
            <div className="grid grid-cols-4 gap-4">
              {Array.from({ length: 8 }, (_, i) => (
                <div
                  key={`skeleton-${i}`}
                  className="h-[100px] animate-pulse rounded-xl border border-[#D9DBEA] bg-gray-50"
                />
              ))}
            </div>
          ) : error ? (
            <Card className="flex flex-col items-center justify-center gap-3 px-4 py-16 text-center">
              <p className="text-[13px] font-medium text-[#080D69]">{error}</p>
              <Button
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={() => selectedTask && fetchFiles(selectedTask.id)}
              >
                Retry
              </Button>
            </Card>
          ) : filteredFiles.length === 0 ? (
            <Card className="flex flex-col items-center justify-center gap-3 px-4 py-16 text-center">
              <File className="h-10 w-10 text-[#D9DBEA]" />
              <p className="text-[13px] font-medium text-[#080D69]">
                No files found
              </p>
              <p className="text-xs text-[#9CA3AF]">
                {searchInput
                  ? "No files match your search"
                  : "Upload files or deliverables to this task"}
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-4 gap-4">
              {filteredFiles.map((file) => {
                const Icon = getFileIcon(file.category);
                const isImage = isImageType(file.mimeType);
                return (
                  <button
                    key={file.id}
                    type="button"
                    onClick={() => setSelectedFile(file)}
                    className="flex flex-col rounded-xl border border-[#D9DBEA] bg-white p-3 text-left transition-all hover:border-[#5665F8] hover:shadow-md"
                  >
                    <div className="mb-2 flex h-[80px] items-center justify-center rounded-lg bg-[#F6F7FB] overflow-hidden">
                      {isImage && file.downloadUrl ? (
                        <FilePreviewThumb url={file.downloadUrl} />
                      ) : (
                        <Icon className="h-8 w-8 text-[#D9DBEA]" />
                      )}
                    </div>
                    <p className="truncate text-xs font-medium text-[#080D69]">
                      {file.originalName}
                    </p>
                    <div className="mt-1 flex items-center gap-2 text-[10px] text-[#9CA3AF]">
                      <span>{formatFileSize(file.fileSize)}</span>
                      <span>·</span>
                      <span>{timeAgo(file.createdAt)}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* File Preview Modal */}
      {selectedFile && (
        <FilePreviewModal
          file={selectedFile}
          onClose={() => setSelectedFile(null)}
        />
      )}
    </div>
  );
}

function FilePreviewThumb({ url }: { url: string }) {
  const { blobUrl, loading, error } = useBlobPreview(url);

  if (loading || !blobUrl) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#F6F7FB]">
        <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#5665F8] border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#F6F7FB]">
        <Image className="h-8 w-8 text-[#D9DBEA]" />
      </div>
    );
  }

  return (
    <img src={blobUrl} alt="Preview" className="h-full w-full object-cover" />
  );
}
