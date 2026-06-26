"use client";

import { Trash2, X } from "lucide-react";

interface DeleteRoleDialogProps {
  open: boolean;
  roleName: string;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

export default function DeleteRoleDialog({
  open,
  roleName,
  onClose,
  onConfirm,
}: DeleteRoleDialogProps) {
  if (!open) return null;

  async function handleConfirm() {
    await onConfirm();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-[380px] rounded-[14px] border border-[#E5E7EB] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_12px_rgba(0,0,0,0.03)]">
        <div className="flex items-center justify-between border-b border-[#E5E7EB] px-5 py-4">
          <h3 className="text-[16px] font-semibold text-[#111827]">Delete Role</h3>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded text-[#9CA3AF] hover:bg-gray-100"
          >
            <X className="h-[16px] w-[16px]" />
          </button>
        </div>

        <div className="px-5 py-5">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#FEF2F2]">
            <Trash2 className="h-7 w-7 text-[#EF4444]" />
          </div>
          <p className="text-center text-[14px] text-[#374151]">
            Are you sure you want to delete{" "}
            <span className="font-semibold text-[#111827]">&ldquo;{roleName}&rdquo;</span>?
          </p>
          <p className="mt-2 text-center text-[13px] text-[#6B7280]">
            This action cannot be undone.
          </p>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[#E5E7EB] px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 items-center rounded-[10px] border border-[#D8DCE8] bg-white px-[18px] text-[14px] font-medium text-[#5F6799] transition-colors hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-[#EF4444] px-[18px] text-[14px] font-medium text-white transition-colors hover:bg-[#DC2626]"
          >
            <Trash2 className="h-[16px] w-[16px]" />
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
