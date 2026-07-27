"use client";

import { File, Upload, X } from "lucide-react";
import { type DragEvent, useRef, useState } from "react";

const ACCEPTED_EXTENSIONS = [
  "pdf",
  "doc",
  "docx",
  "xls",
  "xlsx",
  "ppt",
  "pptx",
  "zip",
];
const MAX_SIZE_MB = 50;

interface FileEntry {
  id: string;
  name: string;
  size: number;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function isValidFile(file: File): boolean {
  const ext = file.name.split(".").pop()?.toLowerCase() || "";
  return (
    ACCEPTED_EXTENSIONS.includes(ext) && file.size <= MAX_SIZE_MB * 1024 * 1024
  );
}

export default function ProjectAttachmentUpload() {
  const [files, setFiles] = useState<FileEntry[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = (incoming: FileList | null) => {
    if (!incoming) return;
    const valid: FileEntry[] = [];
    for (let i = 0; i < incoming.length; i++) {
      if (isValidFile(incoming[i])) {
        valid.push({
          id: `${incoming[i].name}-${Date.now()}-${Math.random()}`,
          name: incoming[i].name,
          size: incoming[i].size,
        });
      }
    }
    setFiles((prev) => [...prev, ...valid]);
  };

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  return (
    <div>
      <div
        onDragOver={(e: DragEvent) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={(e: DragEvent) => {
          e.preventDefault();
          setIsDragOver(false);
          addFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[10px] border-2 border-dashed px-6 py-8 transition-colors ${
          isDragOver
            ? "border-[#5665F8] bg-[#EEF2FF]"
            : "border-[#D8DCE8] bg-white hover:border-[#9CA3AF]"
        }`}
      >
        <Upload className="h-8 w-8 text-[#9CA3AF]" />
        <p className="text-[13px] text-[#6B7280]">
          Drag & Drop Files Here Or{" "}
          <span className="font-medium text-[#5665F8]">Click To Upload</span>
        </p>
        <p className="text-[11px] text-[#9CA3AF]">
          Supports: PDF, DOC, DOCX, XLS, XLSX, PPT, ZIP (Max {MAX_SIZE_MB}MB)
        </p>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPTED_EXTENSIONS.map((e) => `.${e}`).join(",")}
          className="hidden"
          onChange={(e) => addFiles(e.target.files)}
        />
      </div>
      {files.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {files.map((f) => (
            <li
              key={f.id}
              className="flex items-center gap-3 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2"
            >
              <File className="h-4 w-4 shrink-0 text-[#5665F8]" />
              <span className="flex-1 truncate text-[13px] text-[#111827]">
                {f.name}
              </span>
              <span className="shrink-0 text-[11px] text-[#9CA3AF]">
                {formatSize(f.size)}
              </span>
              <button
                type="button"
                onClick={() => removeFile(f.id)}
                className="shrink-0 rounded p-0.5 text-[#9CA3AF] hover:text-[#EF4444] transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
