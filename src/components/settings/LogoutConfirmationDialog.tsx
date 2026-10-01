"use client";

import { Loader2, LogOut, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface LogoutConfirmationDialogProps {
  open: boolean;
  isLoading: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function LogoutConfirmationDialog({
  open,
  isLoading,
  onCancel,
  onConfirm,
}: LogoutConfirmationDialogProps) {
  const cancelButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !isLoading) {
        e.preventDefault();
        onCancel();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, isLoading, onCancel]);

  useEffect(() => {
    if (open && cancelButtonRef.current) {
      cancelButtonRef.current.focus();
    }
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Log out"
        className="w-full max-w-[380px] rounded-[14px] border border-[#E5E7EB] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_12px_rgba(0,0,0,0.03)]"
      >
        <div className="flex items-center justify-between border-b border-[#E5E7EB] px-5 py-4">
          <h3 className="text-[16px] font-semibold text-[#111827]">Log out?</h3>
          <button
            type="button"
            onClick={isLoading ? undefined : onCancel}
            disabled={isLoading}
            className="inline-flex h-8 w-8 items-center justify-center rounded text-[#9CA3AF] hover:bg-gray-100 disabled:opacity-50"
          >
            <X className="h-[16px] w-[16px]" />
          </button>
        </div>

        <div className="px-5 py-5">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#FEF2F2]">
            <LogOut className="h-7 w-7 text-[#EF4444]" />
          </div>
          <p className="text-center text-[14px] text-[#374151]">
            Are you sure you want to log out of Flowtrium?
          </p>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[#E5E7EB] px-5 py-4">
          <button
            ref={cancelButtonRef}
            type="button"
            onClick={isLoading ? undefined : onCancel}
            disabled={isLoading}
            className="inline-flex h-[38px] items-center rounded-lg border border-[#D8DCE8] bg-white px-5 text-[13px] font-medium text-[#5F6799] transition-colors hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={cn(
              "inline-flex h-[38px] items-center gap-2 rounded-lg px-5 text-[13px] font-medium text-white transition-colors",
              isLoading
                ? "cursor-not-allowed bg-[#EF4444]/60"
                : "bg-[#EF4444] hover:bg-[#DC2626]",
            )}
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LogOut className="h-[16px] w-[16px]" />
            )}
            {isLoading ? "Logging out..." : "Log out"}
          </button>
        </div>
      </div>
    </div>
  );
}
