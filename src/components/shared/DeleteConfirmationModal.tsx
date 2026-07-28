"use client";

import { AlertTriangle, Loader2, Trash2, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface DeleteConfirmationModalProps {
  open: boolean;
  title: string;
  description: string;
  warningItems: string[];
  confirmText: string;
  confirmLoadingText: string;
  isLoading: boolean;
  error: string | null;
  onConfirm: () => void;
  onCancel: () => void;
  onResetError: () => void;
}

export default function DeleteConfirmationModal({
  open,
  title,
  description,
  warningItems,
  confirmText,
  confirmLoadingText,
  isLoading,
  error,
  onConfirm,
  onCancel,
  onResetError,
}: DeleteConfirmationModalProps) {
  const cancelButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onCancel();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onCancel]);

  useEffect(() => {
    if (open && cancelButtonRef.current) {
      cancelButtonRef.current.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) {
      onResetError();
    }
  }, [open, onResetError]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Overlay */}
      <button
        type="button"
        className="absolute inset-0 h-full w-full bg-black/50 backdrop-blur-sm"
        onClick={isLoading ? undefined : onCancel}
        aria-label="Close modal"
      />

      {/* Modal */}
      <div
        role="dialog"
        aria-modal="true"
        className="relative flex w-[520px] flex-col rounded-2xl bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-150"
      >
        {/* Header with Close */}
        <div className="flex items-start justify-between px-6 pt-6">
          <div className="flex-1" />
          <button
            type="button"
            onClick={isLoading ? undefined : onCancel}
            disabled={isLoading}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#6B7280] transition-colors hover:bg-gray-50 disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Warning Icon */}
        <div className="flex justify-center -mt-2">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FEE2E2]">
            <Trash2 className="h-8 w-8 text-[#EF4444]" />
          </div>
        </div>

        {/* Title & Subtitle */}
        <div className="px-6 pt-4 pb-0 text-center">
          <h3 className="text-[20px] font-bold text-[#111827]">
            {title}
          </h3>
          <p className="mt-2 text-[14px] text-[#6B7280]">
            {description}
          </p>
        </div>

        {/* Warning Box */}
        {warningItems.length > 0 && (
          <div className="mx-6 mt-5 rounded-xl border border-[#FEE2E2] bg-[#FEF2F2] p-4">
            <div className="flex gap-3">
              <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center">
                <AlertTriangle className="h-5 w-5 text-[#EF4444]" />
              </div>
              <div>
                <p className="text-[14px] font-semibold text-[#111827]">
                  This will also:
                </p>
                <ul className="mt-2 space-y-1">
                  {warningItems.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-[13px] text-[#374151]">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#374151]" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mx-6 mt-4 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] font-medium text-[#DC2626]">
            {error}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-5">
          <button
            ref={cancelButtonRef}
            type="button"
            onClick={isLoading ? undefined : onCancel}
            disabled={isLoading}
            className="inline-flex h-10 items-center rounded-[10px] border border-[#D8DCE8] bg-white px-[18px] text-[14px] font-medium text-[#5F6799] transition-colors hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={cn(
              "inline-flex h-10 items-center gap-2 rounded-[10px] px-[18px] text-[14px] font-medium text-white transition-colors",
              isLoading
                ? "cursor-not-allowed bg-[#EF4444]/60"
                : "bg-[#EF4444] hover:bg-[#DC2626]",
            )}
          >
            {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
            {isLoading ? confirmLoadingText : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
