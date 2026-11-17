"use client";

import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ChevronRight,
  Download,
  Folder,
  FolderPlus,
  History,
  Pencil,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import {
  createProjectFolder,
  deleteProjectFile,
  deleteProjectFolder,
  getProjectFiles,
  getProjectFileVersions,
  moveProjectFile,
  renameProjectFolder,
  uploadProjectFile,
  uploadProjectFileVersion,
} from "@/services/files-assets.service";
import type {
  AssetFile,
  ProjectFile,
  ProjectFolder,
} from "@/types/files-assets";
import {
  authenticatedDownload,
  categoryOf,
  errorText,
  formatFileSize,
  getFileIcon,
  timeAgo,
} from "./file-utils";

/** The shape the page's preview modal takes. */
export function projectFileToAsset(file: {
  id: string;
  originalName: string;
  mimeType: string | null;
  fileSize: number | null;
  downloadUrl: string | null;
  uploadedBy?: number;
  uploader?: AssetFile["uploader"] | null;
  uploaderName?: string | null;
  versionNumber?: number | null;
  createdAt: string;
}): AssetFile {
  return {
    id: file.id,
    source: "project_file",
    originalName: file.originalName,
    fileName: null,
    mimeType: file.mimeType,
    fileSize: file.fileSize,
    driveFileId: null,
    downloadUrl: file.downloadUrl,
    category: categoryOf(file.mimeType),
    uploadedBy: file.uploadedBy ?? 0,
    uploader: file.uploader ?? {
      id: file.uploadedBy ?? 0,
      name: file.uploaderName ?? null,
      email: null,
      avatar: null,
    },
    versionNumber: file.versionNumber ?? undefined,
    createdAt: file.createdAt,
    updatedAt: file.createdAt,
  };
}

function VersionsModal({
  projectId,
  file,
  onClose,
}: {
  projectId: string;
  file: ProjectFile;
  onClose: () => void;
}) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["project-file-versions", projectId, file.id],
    queryFn: () => getProjectFileVersions(projectId, file.id),
  });
  const [downloadError, setDownloadError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Versions of ${file.originalName}`}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#D9DBEA] px-5 py-4">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#080D69]">Version history</p>
            <p className="truncate text-xs text-[#9CA3AF]">{file.originalName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-[#9CA3AF] hover:bg-gray-100 hover:text-[#080D69]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-[60vh] overflow-y-auto px-5 py-3">
          {isLoading ? (
            <p className="py-6 text-center text-xs text-[#9CA3AF]">Loading versions...</p>
          ) : error ? (
            <p className="py-6 text-center text-xs text-[#DC2626]">
              {errorText(error, "Versions could not be loaded")}
            </p>
          ) : (
            <ul className="divide-y divide-[#F3F4F6]">
              {(data ?? []).map((v, i) => (
                <li key={v.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 text-sm font-medium text-[#080D69]">
                      Version {v.versionNumber}
                      {i === 0 && (
                        <span className="rounded-full bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-medium text-[#047857]">
                          Current
                        </span>
                      )}
                    </p>
                    <p className="truncate text-xs text-[#9CA3AF]">
                      {v.originalName} · {formatFileSize(v.fileSize)} ·{" "}
                      {v.uploader?.name ?? "Unknown"} · {timeAgo(v.createdAt)}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setDownloadError(null);
                      authenticatedDownload(v.downloadUrl, v.originalName).catch(() =>
                        setDownloadError("Download failed. Try again."),
                      );
                    }}
                  >
                    <Download className="mr-1.5 h-3.5 w-3.5" />
                    Download
                  </Button>
                </li>
              ))}
            </ul>
          )}
          {downloadError && <p className="pb-2 text-xs text-[#DC2626]">{downloadError}</p>}
        </div>
      </div>
    </div>
  );
}

function FolderNameForm({
  initial,
  submitLabel,
  pending,
  onSubmit,
  onCancel,
}: {
  initial: string;
  submitLabel: string;
  pending: boolean;
  onSubmit: (name: string) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(initial);
  return (
    <form
      className="flex items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (name.trim()) onSubmit(name.trim());
      }}
    >
      <input
        autoFocus
        value={name}
        maxLength={100}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && onCancel()}
        placeholder="Folder name"
        aria-label="Folder name"
        className="h-7 w-[180px] rounded-md border border-[#D9DBEA] px-2 text-xs text-[#080D69] outline-none focus:border-[#5665F8]"
      />
      <Button size="sm" type="submit" disabled={pending || !name.trim()}>
        {pending ? "Saving..." : submitLabel}
      </Button>
      <Button size="sm" variant="ghost" type="button" onClick={onCancel}>
        Cancel
      </Button>
    </form>
  );
}

export default function ProjectFilesSection({
  projectId,
  searchText,
  onPreview,
}: {
  projectId: string;
  searchText: string;
  onPreview: (file: AssetFile) => void;
}) {
  const qc = useQueryClient();
  const queryKey = ["project-files", projectId];
  const { data, isLoading, error, refetch } = useQuery({
    queryKey,
    queryFn: () => getProjectFiles(projectId),
  });

  const [folderId, setFolderId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [versionsOf, setVersionsOf] = useState<ProjectFile | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const uploadInput = useRef<HTMLInputElement>(null);
  const versionInput = useRef<HTMLInputElement>(null);
  const versionTarget = useRef<ProjectFile | null>(null);

  // A different project starts at its top level.
  useEffect(() => {
    setFolderId(null);
    setCreating(false);
    setRenamingId(null);
    setNotice(null);
  }, [projectId]);

  const refresh = () => {
    qc.invalidateQueries({ queryKey });
    qc.invalidateQueries({ queryKey: ["project-file-versions", projectId] });
  };
  const done = (text: string) => () => {
    setNotice({ ok: true, text });
    refresh();
  };
  const failed = (fallback: string) => (err: unknown) =>
    setNotice({ ok: false, text: errorText(err, fallback) });

  const upload = useMutation({
    mutationFn: (file: File) => uploadProjectFile(projectId, file, folderId),
    onSuccess: done("File uploaded"),
    onError: failed("Upload failed"),
  });
  const newVersion = useMutation({
    mutationFn: ({ target, file }: { target: ProjectFile; file: File }) =>
      uploadProjectFileVersion(projectId, target.id, file),
    onSuccess: (v) => {
      setNotice({ ok: true, text: `Version ${v.versionNumber} uploaded` });
      refresh();
    },
    onError: failed("New version could not be uploaded"),
  });
  const move = useMutation({
    mutationFn: ({ fileId, to }: { fileId: string; to: string | null }) =>
      moveProjectFile(projectId, fileId, to),
    onSuccess: done("File moved"),
    onError: failed("File could not be moved"),
  });
  const removeFile = useMutation({
    mutationFn: (fileId: string) => deleteProjectFile(projectId, fileId),
    onSuccess: done("File deleted"),
    onError: failed("File could not be deleted"),
  });
  const createFolder = useMutation({
    mutationFn: (name: string) => createProjectFolder(projectId, name),
    onSuccess: () => {
      setCreating(false);
      done("Folder created")();
    },
    onError: failed("Folder could not be created"),
  });
  const renameFolder = useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) =>
      renameProjectFolder(projectId, id, name),
    onSuccess: () => {
      setRenamingId(null);
      done("Folder renamed")();
    },
    onError: failed("Folder could not be renamed"),
  });
  const removeFolder = useMutation({
    mutationFn: (id: string) => deleteProjectFolder(projectId, id),
    onSuccess: () => {
      setFolderId(null);
      done("Folder deleted; its files moved to Project files")();
    },
    onError: failed("Folder could not be deleted"),
  });

  if (isLoading) {
    return <div className="h-[120px] animate-pulse rounded-xl border border-[#D9DBEA] bg-gray-50" />;
  }
  if (error) {
    const forbidden = (error as { message?: string })?.message === "Forbidden";
    return (
      <Card className="flex items-center justify-between gap-3 px-4 py-4">
        <p className="text-[13px] text-[#5F6799]">
          {forbidden
            ? "Project files are visible to the project's team only."
            : errorText(error, "Project files could not be loaded")}
        </p>
        {!forbidden && (
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Retry
          </Button>
        )}
      </Card>
    );
  }
  if (!data) return null;

  const needle = searchText.trim().toLowerCase();
  const matches = (name: string) => !needle || name.toLowerCase().includes(needle);
  const currentFolder: ProjectFolder | undefined = data.folders.find((f) => f.id === folderId);
  const folders = folderId ? [] : data.folders.filter((f) => matches(f.name));
  const files = data.files.filter((f) => (f.folderId ?? null) === folderId && matches(f.originalName));
  const busy =
    upload.isPending || newVersion.isPending || move.isPending || removeFile.isPending;

  return (
    <section className="space-y-3 rounded-xl border border-[#D9DBEA] bg-white p-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2 text-sm">
          <button
            type="button"
            onClick={() => {
              setFolderId(null);
              setNotice(null);
            }}
            className={`font-semibold ${folderId ? "text-[#5665F8] hover:underline" : "text-[#080D69]"}`}
          >
            Project files
          </button>
          {currentFolder && (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-[#9CA3AF]" />
              <span className="truncate font-semibold text-[#080D69]">{currentFolder.name}</span>
            </>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {currentFolder?.canChange && renamingId !== currentFolder.id && (
            <>
              <Button size="sm" variant="ghost" onClick={() => setRenamingId(currentFolder.id)}>
                <Pencil className="mr-1.5 h-3.5 w-3.5" />
                Rename
              </Button>
              <Button
                size="sm"
                variant="ghost"
                disabled={removeFolder.isPending}
                onClick={() => {
                  if (
                    window.confirm(
                      `Delete the folder "${currentFolder.name}"? Its files are kept and move to Project files.`,
                    )
                  )
                    removeFolder.mutate(currentFolder.id);
                }}
              >
                <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                Delete folder
              </Button>
            </>
          )}
          {!folderId && !creating && (
            <Button size="sm" variant="outline" onClick={() => setCreating(true)}>
              <FolderPlus className="mr-1.5 h-3.5 w-3.5" />
              New folder
            </Button>
          )}
          <Button size="sm" disabled={busy} onClick={() => uploadInput.current?.click()}>
            <Upload className="mr-1.5 h-3.5 w-3.5" />
            {upload.isPending ? "Uploading..." : "Upload file"}
          </Button>
          <input
            ref={uploadInput}
            type="file"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) {
                setNotice(null);
                upload.mutate(file);
              }
            }}
          />
          <input
            ref={versionInput}
            type="file"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              const target = versionTarget.current;
              e.target.value = "";
              if (file && target) {
                setNotice(null);
                newVersion.mutate({ target, file });
              }
            }}
          />
        </div>
      </div>

      {currentFolder && renamingId === currentFolder.id && (
        <FolderNameForm
          initial={currentFolder.name}
          submitLabel="Rename"
          pending={renameFolder.isPending}
          onSubmit={(name) => renameFolder.mutate({ id: currentFolder.id, name })}
          onCancel={() => {
            setRenamingId(null);
            setNotice(null);
          }}
        />
      )}
      {creating && (
        <FolderNameForm
          initial=""
          submitLabel="Create"
          pending={createFolder.isPending}
          onSubmit={(name) => createFolder.mutate(name)}
          onCancel={() => {
            setCreating(false);
            setNotice(null);
          }}
        />
      )}
      {notice && (
        <p
          role="status"
          className={`text-xs font-medium ${notice.ok ? "text-[#047857]" : "text-[#DC2626]"}`}
        >
          {notice.text}
        </p>
      )}

      {/* Folders */}
      {folders.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {folders.map((folder) => (
            <button
              key={folder.id}
              type="button"
              onClick={() => {
                setFolderId(folder.id);
                setCreating(false);
                setNotice(null);
              }}
              className="flex items-center gap-3 rounded-lg border border-[#D9DBEA] p-3 text-left transition-all hover:border-[#5665F8] hover:shadow-sm"
            >
              <Folder className="h-5 w-5 shrink-0 text-[#5665F8]" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-[#080D69]">{folder.name}</p>
                <p className="text-xs text-[#9CA3AF]">
                  {folder.fileCount} file{folder.fileCount !== 1 ? "s" : ""}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Files */}
      {files.length === 0 ? (
        folders.length === 0 && (
          <p className="py-4 text-center text-xs text-[#9CA3AF]">
            {needle
              ? "No project files match your search"
              : folderId
                ? "This folder is empty. Upload a file or move one here."
                : "No project files yet. Upload a file or create a folder."}
          </p>
        )
      ) : (
        <ul className="divide-y divide-[#F3F4F6] rounded-lg border border-[#EEF0F6]">
          {files.map((file) => {
            const Icon = getFileIcon(categoryOf(file.mimeType));
            return (
              <li key={file.id} className="flex flex-wrap items-center gap-3 px-3 py-2.5">
                <button
                  type="button"
                  onClick={() => onPreview(projectFileToAsset(file))}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                >
                  <Icon className="h-5 w-5 shrink-0 text-[#5665F8]" />
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 truncate text-sm font-medium text-[#080D69] hover:underline">
                      <span className="truncate">{file.originalName}</span>
                      {file.versionNumber > 1 && (
                        <span className="shrink-0 rounded-full bg-[#5665F81A] px-1.5 py-0.5 text-[10px] font-semibold text-[#5665F8]">
                          v{file.versionNumber}
                        </span>
                      )}
                    </p>
                    <p className="truncate text-xs text-[#9CA3AF]">
                      {formatFileSize(file.fileSize)} · {file.uploader?.name ?? "Unknown"} ·{" "}
                      {timeAgo(file.createdAt)}
                    </p>
                  </div>
                </button>
                <div className="flex flex-wrap items-center gap-1">
                  {file.canChange && data.folders.length > 0 && (
                    <select
                      aria-label={`Move ${file.originalName}`}
                      value={file.folderId ?? ""}
                      disabled={move.isPending}
                      onChange={(e) =>
                        move.mutate({ fileId: file.id, to: e.target.value || null })
                      }
                      className="h-7 max-w-[140px] rounded-md border border-[#D9DBEA] bg-white px-1.5 text-xs text-[#5F6799]"
                    >
                      <option value="">Project files</option>
                      {data.folders.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name}
                        </option>
                      ))}
                    </select>
                  )}
                  <IconButton
                    label="Download"
                    onClick={() =>
                      authenticatedDownload(file.downloadUrl, file.originalName).catch(() =>
                        setNotice({ ok: false, text: "Download failed. Try again." }),
                      )
                    }
                  >
                    <Download className="h-3.5 w-3.5" />
                  </IconButton>
                  <IconButton
                    label={`Version history (${file.versionCount})`}
                    onClick={() => setVersionsOf(file)}
                  >
                    <History className="h-3.5 w-3.5" />
                  </IconButton>
                  {file.canChange && (
                    <>
                      <IconButton
                        label="Upload new version"
                        disabled={busy}
                        onClick={() => {
                          versionTarget.current = file;
                          versionInput.current?.click();
                        }}
                      >
                        <Upload className="h-3.5 w-3.5" />
                      </IconButton>
                      <IconButton
                        label="Delete"
                        disabled={busy}
                        onClick={() => {
                          const all =
                            file.versionCount > 1 ? ` and all ${file.versionCount} versions` : "";
                          if (window.confirm(`Delete "${file.originalName}"${all}?`))
                            removeFile.mutate(file.id);
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </IconButton>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {versionsOf && (
        <VersionsModal projectId={projectId} file={versionsOf} onClose={() => setVersionsOf(null)} />
      )}
    </section>
  );
}

function IconButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="rounded-md p-1.5 text-[#5F6799] hover:bg-gray-100 hover:text-[#080D69] disabled:opacity-50"
    >
      {children}
    </button>
  );
}
