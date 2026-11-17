"use client";

import { Plus, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { WorkingSchedule } from "../types/working-schedule.types";

const SHIFT_TYPES = [
  { value: "Morning", label: "Morning" },
  { value: "Afternoon", label: "Afternoon" },
  { value: "Evening", label: "Evening" },
  { value: "Night", label: "Night" },
  { value: "Custom", label: "Custom" },
];

const AVATAR_COLORS = [
  "bg-[#ADB3DF] text-[#080D69]",
  "bg-[#FDE68A] text-[#92400E]",
  "bg-[#BFDBFE] text-[#1E40AF]",
  "bg-[#FECACA] text-[#991B1B]",
  "bg-[#D1FAE5] text-[#065F46]",
  "bg-[#E9D5FF] text-[#6B21A8]",
];

const SUGGESTED_MEMBERS = [
  { name: "Alice Chen", initials: "AC" },
  { name: "Bob Martinez", initials: "BM" },
  { name: "Carol Smith", initials: "CS" },
  { name: "David Kim", initials: "DK" },
  { name: "Eve Johnson", initials: "EJ" },
  { name: "Frank Lee", initials: "FL" },
];

interface AddScheduleModalProps {
  open: boolean;
  schedule: WorkingSchedule | null;
  onClose: () => void;
  onSave: (data: {
    name: string;
    startTime: string;
    endTime: string;
    breakTime: string;
  }) => void;
}

export default function AddScheduleModal({
  open,
  schedule,
  onClose,
  onSave,
}: AddScheduleModalProps) {
  const [name, setName] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [breakTime, setBreakTime] = useState("30 min");
  const [assignedMembers, setAssignedMembers] = useState<string[]>([]);
  const [closing, setClosing] = useState(false);
  const isEdit = schedule !== null;

  useEffect(() => {
    if (open) {
      if (schedule) {
        setName(schedule.shiftType);
        setStartTime(schedule.startTime);
        setEndTime(schedule.endTime);
      } else {
        setName("");
        setStartTime("");
        setEndTime("");
      }
      setBreakTime("30 min");
      setAssignedMembers([]);
      setClosing(false);
    }
  }, [open, schedule]);

  const isValid =
    name.trim().length > 0 && startTime.length > 0 && endTime.length > 0;

  const handleClose = useCallback(() => {
    setClosing(true);
    setTimeout(() => {
      onClose();
      setClosing(false);
    }, 150);
  }, [onClose]);

  function handleSave() {
    if (!isValid) return;
    // Backend payload: only shift type, start time, end time
    // Assigned members and break time are UI-only until API support
    onSave({ name, startTime, endTime, breakTime });
    handleClose();
  }

  function toggleMember(member: string) {
    setAssignedMembers((prev) =>
      prev.includes(member)
        ? prev.filter((m) => m !== member)
        : [...prev, member],
    );
  }

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/40 transition-opacity duration-150 ${
        closing ? "opacity-0" : "opacity-100"
      }`}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") handleClose();
      }}
    >
      <div
        className={`w-full max-w-[640px] rounded-[18px] border border-[#E5E7EB] bg-white shadow-xl transition-all duration-180 ${
          closing ? "scale-95 opacity-0" : "scale-100 opacity-100"
        }`}
      >
        <div className="flex items-start justify-between border-b border-[#E5E7EB] px-6 py-5">
          <div>
            <h3 className="text-[16px] font-semibold text-[#111827]">
              {isEdit ? "Edit Schedule" : "New Schedule"}
            </h3>
            <p className="mt-[2px] text-[12px] text-[#6B7280]">
              {isEdit
                ? "Update the working schedule for your organization."
                : "Create a working schedule for your organization."}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#9CA3AF] transition-colors hover:bg-gray-100"
          >
            <X className="h-[18px] w-[18px]" strokeWidth={1.8} />
          </button>
        </div>

        <div className="px-6 py-5">
          <div className="space-y-5">
            <div>
              <label className="mb-[6px] block text-[13px] font-medium text-[#374151]">
                Shift Type
              </label>
              <select
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#111827] outline-none transition-all duration-150 focus:border-[#4F46E5] focus:ring-1 focus:ring-[#4F46E5]/20"
              >
                <option value="" disabled>
                  Select shift type
                </option>
                {SHIFT_TYPES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="mb-[6px] block text-[13px] font-medium text-[#374151]">
                  Start Time
                </label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#111827] outline-none transition-all duration-150 focus:border-[#4F46E5] focus:ring-1 focus:ring-[#4F46E5]/20"
                />
              </div>
              <div>
                <label className="mb-[6px] block text-[13px] font-medium text-[#374151]">
                  End Time
                </label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#111827] outline-none transition-all duration-150 focus:border-[#4F46E5] focus:ring-1 focus:ring-[#4F46E5]/20"
                />
              </div>
              <div>
                <label className="mb-[6px] block text-[13px] font-medium text-[#374151]">
                  Break Time
                </label>
                <select
                  value={breakTime}
                  onChange={(e) => setBreakTime(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#111827] outline-none transition-all duration-150 focus:border-[#4F46E5] focus:ring-1 focus:ring-[#4F46E5]/20"
                >
                  <option value="15 min">15 min</option>
                  <option value="30 min">30 min</option>
                  <option value="45 min">45 min</option>
                  <option value="60 min">60 min</option>
                  <option value="90 min">90 min</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-[6px] block text-[13px] font-medium text-[#374151]">
                Assigned Members{" "}
                <span className="text-[11px] font-normal text-[#9CA3AF]">
                  (coming soon)
                </span>
              </label>
              <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white p-3">
                {assignedMembers.map((member, idx) => (
                  <div
                    key={member}
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-[10px] font-semibold ring-2 ring-white ${
                      AVATAR_COLORS[idx % AVATAR_COLORS.length]
                    }`}
                    title={member}
                  >
                    {member
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                ))}
                <div className="relative group">
                  <button
                    type="button"
                    className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-dashed border-[#CBD5E1] text-[#9CA3AF] transition-all duration-150 hover:border-[#4F46E5] hover:text-[#4F46E5]"
                  >
                    <Plus className="h-4 w-4" strokeWidth={1.8} />
                  </button>
                  <div className="absolute left-0 top-full z-10 mt-2 hidden w-48 rounded-lg border border-[#E5E7EB] bg-white p-2 shadow-lg group-hover:block">
                    <p className="mb-1 px-2 text-[11px] font-medium text-[#6B7280]">
                      Select members
                    </p>
                    <div className="space-y-[2px]">
                      {SUGGESTED_MEMBERS.map((member) => {
                        const isSelected = assignedMembers.includes(
                          member.name,
                        );
                        return (
                          <button
                            type="button"
                            key={member.initials}
                            onClick={() => toggleMember(member.name)}
                            className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[12px] transition-colors ${
                              isSelected
                                ? "bg-[#EEF2FF] text-[#4F46E5]"
                                : "text-[#374151] hover:bg-[#F9FAFB]"
                            }`}
                          >
                            <div
                              className={`flex h-6 w-6 items-center justify-center rounded-full text-[9px] font-semibold ${
                                AVATAR_COLORS[
                                  SUGGESTED_MEMBERS.indexOf(member) %
                                    AVATAR_COLORS.length
                                ]
                              }`}
                            >
                              {member.initials}
                            </div>
                            {member.name}
                            {isSelected && (
                              <span className="ml-auto text-[11px] text-[#4F46E5]">
                                ✓
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
              {assignedMembers.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {assignedMembers.map((member) => (
                    <span
                      key={member}
                      className="inline-flex items-center gap-1 rounded-md bg-[#EEF2FF] px-2 py-1 text-[11px] text-[#4F46E5]"
                    >
                      {member}
                      <button
                        type="button"
                        onClick={() => toggleMember(member)}
                        className="ml-0.5 hover:text-[#EF4444]"
                      >
                        <X className="h-3 w-3" strokeWidth={2} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3 border-t border-[#E5E7EB] pt-5">
            <button
              type="button"
              onClick={handleClose}
              className="inline-flex h-[38px] items-center rounded-lg border border-[#D9DBEA] bg-white px-5 text-[13px] font-medium text-[#5F6799] transition-colors hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!isValid}
              onClick={handleSave}
              className="inline-flex h-[38px] items-center gap-2 rounded-lg bg-[#030526] px-5 text-[13px] font-medium text-white transition-colors hover:bg-[#1a1d30] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isEdit ? "Save Changes" : "Create Schedule"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
