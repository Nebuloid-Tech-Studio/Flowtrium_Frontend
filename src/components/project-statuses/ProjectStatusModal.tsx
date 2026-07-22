"use client";

import { type FormEvent, useEffect, useState } from "react";
import { X, Loader2 } from "lucide-react";
import {
  updateProjectStatus,
  getProjectStatusById,
} from "@/services/project-status.service";
import type { ProjectStatus } from "@/types/project-status";

interface ProjectStatusModalProps {
  open: boolean;
  statusId?: string | null;
  onClose: () => void;
  onSaved: () => void;
}

interface FormErrors {
  name?: string;
  color?: string;
}

const PRESET_COLORS = [
  "#3B82F6",
  "#22C55E",
  "#F97316",
  "#EF4444",
  "#8B5CF6",
  "#EC4899",
  "#14B8A6",
  "#F59E0B",
  "#6366F1",
  "#6B7280",
];

export default function ProjectStatusModal({
  open,
  statusId,
  onClose,
  onSaved,
}: ProjectStatusModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("#3B82F6");
  const [sortOrder, setSortOrder] = useState(1);
  const [isDefault, setIsDefault] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [customColor, setCustomColor] = useState("#3B82F6");

  useEffect(() => {
    if (open) {
      setName("");
      setDescription("");
      setColor("#3B82F6");
      setCustomColor("#3B82F6");
      setSortOrder(1);
      setIsDefault(false);
      setIsCompleted(false);
      setErrors({});
      setServerError(null);

      if (statusId) {
        loadStatus(statusId);
      }
    }
  }, [open, statusId]);

  async function loadStatus(id: string) {
    try {
      const res = await getProjectStatusById(id);
      if (res.data) {
        const s = res.data;
        setName(s.name || "");
        setDescription(s.description || "");
        setColor(s.color || "#3B82F6");
        setCustomColor(s.color || "#3B82F6");
        setSortOrder(s.sortOrder || 1);
        setIsDefault(s.isDefault || false);
        setIsCompleted(s.isCompleted || false);
      }
    } catch {
      // silently fail
    }
  }

  if (!open) return null;

  function validate(): boolean {
    const newErrors: FormErrors = {};
    if (!name.trim()) newErrors.name = "Status name is required";
    if (!color) newErrors.color = "Color is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    setServerError(null);
    try {
      const payload = {
        name: name.trim(),
        description: description.trim() || undefined,
        color,
        sortOrder,
        isDefault,
        isCompleted,
      };

      if (statusId) {
        await updateProjectStatus(statusId, payload);
      }

      onSaved();
      onClose();
    } catch (err: unknown) {
      const apiErr = err as {
        message?: string;
        status?: number;
        errors?: string[];
      };
      if (apiErr?.status === 409) {
        setServerError(apiErr.message || "Status name already exists");
      } else if (apiErr?.errors && apiErr.errors.length > 0) {
        setServerError(apiErr.errors[0]);
      } else {
        setServerError(apiErr?.message || "Failed to save status.");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        onKeyDown={(e) => {
          if (e.key === "Escape") onClose();
        }}
        role="button"
        tabIndex={0}
        aria-label="Close modal"
      />

      <div className="relative flex w-[640px] max-h-[90vh] flex-col rounded-2xl bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-start justify-between border-b border-[#E5E7EB] px-6 py-5">
          <div>
            <h2 className="text-[18px] font-semibold text-[#111827]">
              Edit Status
            </h2>
            <p className="mt-1 text-[13px] text-[#6B7280]">
              Update status information.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6B7280] hover:bg-gray-100 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto px-6 py-5 space-y-5"
        >
          {serverError && (
            <div className="rounded-lg bg-[#FEF2F2] px-4 py-3 text-[13px] text-[#EF4444]">
              {serverError}
            </div>
          )}

          <div>
            <label className="mb-[6px] block text-[13px] font-medium text-[#374151]">
              Status Name <span className="text-[#EF4444]">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Planning"
              className={`h-[42px] w-full rounded-[10px] border ${
                errors.name ? "border-[#EF4444]" : "border-[#b8bdf8]"
              } bg-[#F0F1F7] px-3 text-[13px] text-[#111827] outline-none focus:border-[#3B82F6] focus:ring-1 focus:ring-[#3B82F6] transition-colors`}
            />
            {errors.name && (
              <p className="mt-1 text-[12px] text-[#EF4444]">{errors.name}</p>
            )}
          </div>

          <div>
            <label className="mb-[6px] block text-[13px] font-medium text-[#374151]">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description"
              rows={3}
              className="w-full rounded-[10px] border border-[#b8bdf8] bg-[#F0F1F7] px-3 py-2 text-[13px] text-[#111827] outline-none focus:border-[#3B82F6] focus:ring-1 focus:ring-[#3B82F6] transition-colors resize-none"
            />
          </div>

          <div>
            <label className="mb-[6px] block text-[13px] font-medium text-[#374151]">
              Color <span className="text-[#EF4444]">*</span>
            </label>
            <div className="flex items-center gap-2 flex-wrap">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setColor(c);
                    setCustomColor(c);
                  }}
                  className={`h-8 w-8 rounded-full border-2 transition-colors ${
                    color === c
                      ? "border-[#111827] scale-110"
                      : "border-transparent hover:scale-105"
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
              <div className="relative ml-2">
                <input
                  type="color"
                  value={customColor}
                  onChange={(e) => {
                    setCustomColor(e.target.value);
                    setColor(e.target.value);
                  }}
                  className="h-8 w-8 cursor-pointer rounded-full border-2 border-[#E5E7EB] appearance-none [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border-none"
                />
              </div>
              <span className="ml-2 text-[12px] font-mono text-[#6B7280]">
                {color}
              </span>
            </div>
            {errors.color && (
              <p className="mt-1 text-[12px] text-[#EF4444]">{errors.color}</p>
            )}
          </div>

          <div>
            <label className="mb-[6px] block text-[13px] font-medium text-[#374151]">
              Sort Order
            </label>
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
              min={1}
              readOnly
              className="h-[42px] w-[120px] rounded-[10px] border border-[#b8bdf8] bg-[#F0F1F7] px-3 text-[13px] text-[#111827] outline-none cursor-not-allowed opacity-70"
            />
            <p className="mt-1 text-[11px] text-[#9CA3AF]">
              Reorder by dragging rows in the list.
            </p>
          </div>

          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <div className="relative">
                <input
                  type="checkbox"
                  checked={isCompleted}
                  onChange={(e) => setIsCompleted(e.target.checked)}
                  className="sr-only"
                />
                <div
                  className={`h-5 w-9 rounded-full transition-colors ${
                    isCompleted ? "bg-[#3B82F6]" : "bg-[#D1D5DB]"
                  }`}
                >
                  <div
                    className={`h-4 w-4 rounded-full bg-white shadow-sm transition-transform mt-[2px] ${
                      isCompleted ? "translate-x-[18px]" : "translate-x-[2px]"
                    }`}
                  />
                </div>
              </div>
              <span className="text-[13px] font-medium text-[#374151]">
                Completed Status
              </span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <div className="relative">
                <input
                  type="checkbox"
                  checked={isDefault}
                  onChange={(e) => setIsDefault(e.target.checked)}
                  className="sr-only"
                />
                <div
                  className={`h-5 w-9 rounded-full transition-colors ${
                    isDefault ? "bg-[#3B82F6]" : "bg-[#D1D5DB]"
                  }`}
                >
                  <div
                    className={`h-4 w-4 rounded-full bg-white shadow-sm transition-transform mt-[2px] ${
                      isDefault ? "translate-x-[18px]" : "translate-x-[2px]"
                    }`}
                  />
                </div>
              </div>
              <span className="text-[13px] font-medium text-[#374151]">
                Default Status
              </span>
            </label>
          </div>
        </form>

        <div className="flex items-center justify-end gap-3 border-t border-[#E5E7EB] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="h-[38px] rounded-lg border border-[#E5E7EB] bg-white px-5 text-[13px] font-medium text-[#374151] hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving}
            className="inline-flex h-[38px] items-center gap-2 rounded-lg bg-[#3B82F6] px-5 text-[13px] font-medium text-white hover:bg-[#2563EB] disabled:opacity-50 transition-colors"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
