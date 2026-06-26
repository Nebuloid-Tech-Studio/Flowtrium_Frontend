"use client";

import { type FormEvent, useState } from "react";
import { Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface AddRoleModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: { name: string; description: string }) => Promise<void>;
}

export default function AddRoleModal({ open, onClose, onSave }: AddRoleModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Role name is required.");
      return;
    }

    setSaving(true);
    try {
      await onSave({ name: name.trim(), description: description.trim() });
      setName("");
      setDescription("");
      onClose();
    } catch (err) {
      const msg =
        (err as { message?: string }).message ||
        (err as { errors?: string[] })?.errors?.[0] ||
        "Failed to create role.";
      setError(msg);
    } finally {
      setSaving(false);
    }
  }

  function handleClose() {
    setName("");
    setDescription("");
    setError(null);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-[420px] rounded-[14px] border border-[#E5E7EB] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_12px_rgba(0,0,0,0.03)]">
        <div className="flex items-center justify-between border-b border-[#E5E7EB] px-5 py-4">
          <h3 className="text-[16px] font-semibold text-[#111827]">Create New Role</h3>
          <button
            type="button"
            onClick={handleClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded text-[#9CA3AF] hover:bg-gray-100"
          >
            <X className="h-[16px] w-[16px]" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-5 py-5">
          <div className="flex flex-col">
            <label className="mb-[6px] text-[13px] font-medium text-[#374151]">
              Role Name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Intern"
              className="h-10 w-full rounded-[10px] border border-[#D8DCE8] bg-white px-3 text-[14px] text-[#111827] outline-none transition-colors focus:border-[#5665F8]"
              autoFocus
            />
          </div>

          <div className="flex flex-col">
            <label className="mb-[6px] text-[13px] font-medium text-[#374151]">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description"
              rows={3}
              className="w-full rounded-[10px] border border-[#D8DCE8] bg-white px-3 py-2 text-[14px] text-[#111827] outline-none transition-colors focus:border-[#5665F8] resize-none"
            />
          </div>

          {error && (
            <p className="text-[13px] font-medium text-[#EF4444]">{error}</p>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-[#E5E7EB] pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="inline-flex h-10 items-center rounded-[10px] border border-[#D8DCE8] bg-white px-[18px] text-[14px] font-medium text-[#5F6799] transition-colors hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className={cn(
                "inline-flex h-10 items-center gap-2 rounded-[10px] px-[18px] text-[14px] font-medium text-white transition-colors",
                saving
                  ? "cursor-not-allowed bg-[#5665F8]/60"
                  : "bg-[#5665F8] hover:bg-[#4755E0]",
              )}
            >
              {saving && <Loader2 className="h-[16px] w-[16px] animate-spin" />}
              {saving ? "Creating..." : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
