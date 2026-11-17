"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight } from "lucide-react";
import { searchFiles } from "@/services/files-assets.service";
import type { AssetFile, FileSearchResult } from "@/types/files-assets";
import { errorText, formatFileSize, getFileIcon, timeAgo } from "./file-utils";
import { projectFileToAsset } from "./ProjectFilesSection";

const SOURCE_LABEL: Record<FileSearchResult["source"], string> = {
  attachment: "Task attachment",
  deliverable_version: "Design",
  project_file: "Project file",
};

function toAsset(result: FileSearchResult): AssetFile {
  if (result.source === "project_file") return projectFileToAsset(result);
  return {
    id: result.id,
    source: result.source,
    originalName: result.originalName,
    fileName: null,
    mimeType: result.mimeType,
    fileSize: result.fileSize,
    driveFileId: null,
    downloadUrl: result.downloadUrl,
    category: result.category,
    uploadedBy: 0,
    uploader: { id: 0, name: result.uploaderName, email: null, avatar: null },
    versionNumber: result.versionNumber ?? undefined,
    createdAt: result.createdAt,
    updatedAt: result.createdAt,
  };
}

/** Files whose name matches the search box, across every project and task the person can see. */
export default function FileSearchResults({
  text,
  onPreview,
}: {
  text: string;
  onPreview: (file: AssetFile) => void;
}) {
  // Waits for a pause in typing before asking the server.
  const [query, setQuery] = useState(text.trim());
  useEffect(() => {
    const id = window.setTimeout(() => setQuery(text.trim()), 300);
    return () => window.clearTimeout(id);
  }, [text]);

  const enabled = query.length >= 2;
  const { data, isFetching, error } = useQuery({
    queryKey: ["files-search", query],
    queryFn: () => searchFiles(query),
    enabled,
    staleTime: 30_000,
  });

  if (!enabled) return null;

  const results = data?.files ?? [];
  return (
    <section className="rounded-xl border border-[#D9DBEA] bg-white p-4">
      <p className="mb-2 text-sm font-semibold text-[#080D69]">
        Files matching &ldquo;{query}&rdquo;
        {isFetching && <span className="ml-2 text-xs font-normal text-[#9CA3AF]">Searching...</span>}
      </p>
      {error ? (
        <p className="text-xs text-[#DC2626]">{errorText(error, "Search failed")}</p>
      ) : !isFetching && results.length === 0 ? (
        <p className="text-xs text-[#9CA3AF]">No files with that name.</p>
      ) : (
        <ul className="divide-y divide-[#F3F4F6]">
          {results.map((r) => {
            const Icon = getFileIcon(r.category);
            return (
              <li key={`${r.source}-${r.id}`}>
                <button
                  type="button"
                  onClick={() => onPreview(toAsset(r))}
                  className="flex w-full items-center gap-3 py-2.5 text-left hover:bg-[#F9FAFB]"
                >
                  <Icon className="h-5 w-5 shrink-0 text-[#5665F8]" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[#080D69]">
                      {r.originalName}
                      {r.versionNumber && r.versionNumber > 1 ? (
                        <span className="ml-2 text-[10px] font-semibold text-[#5665F8]">
                          v{r.versionNumber}
                        </span>
                      ) : null}
                    </p>
                    <p className="flex flex-wrap items-center gap-1 text-xs text-[#9CA3AF]">
                      <span>{r.projectName}</span>
                      <ChevronRight className="h-3 w-3" />
                      <span>
                        {r.source === "project_file"
                          ? r.folderName ?? "Project files"
                          : r.taskTitle}
                      </span>
                      <span>· {SOURCE_LABEL[r.source]}</span>
                      <span>· {formatFileSize(r.fileSize)}</span>
                      <span>· {timeAgo(r.createdAt)}</span>
                    </p>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {results.length >= 50 && (
        <p className="mt-2 text-xs text-[#9CA3AF]">Showing the 50 newest matches. Type more to narrow it down.</p>
      )}
    </section>
  );
}
