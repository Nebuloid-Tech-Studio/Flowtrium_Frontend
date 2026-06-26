"use client";

import {
  BriefcaseBusiness,
  CalendarClock,
  Plus,
  SquarePen,
} from "lucide-react";
import { useCallback, useState } from "react";
import type { WorkingSchedule } from "../types/working-schedule.types";
import AddScheduleModal from "./AddScheduleModal";

const BADGE: Record<string, { label: string; bg: string; text: string }> = {
  Morning: { label: "Morning", bg: "bg-[#22C55E1A]", text: "text-[#16A34A]" },
  Afternoon: {
    label: "Afternoon",
    bg: "bg-[#3B82F61A]",
    text: "text-[#2563EB]",
  },
  Evening: {
    label: "Evening",
    bg: "bg-[#F973161A]",
    text: "text-[#EA580C]",
  },
  Night: { label: "Night", bg: "bg-[#8B5CF61A]", text: "text-[#7C3AED]" },
  Custom: { label: "Custom", bg: "bg-[#6B72801A]", text: "text-[#6B7280]" },
};

function getBadge(shiftType: string) {
  return BADGE[shiftType] ?? BADGE.Custom;
}

function formatTime(time: string) {
  if (!time) return "—";
  const [h, m] = time.split(":");
  const hour = Number.parseInt(h, 10);
  const ampm = hour >= 12 ? "PM" : "AM";
  const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return `${hour12}:${m} ${ampm}`;
}

interface ScheduleTableSectionProps {
  schedule: WorkingSchedule | null;
  formWorkingDays: string[];
  onSave: (data: WorkingSchedule) => void;
  isSaving?: boolean;
}

export default function ScheduleTableSection({
  schedule,
  formWorkingDays,
  onSave,
  isSaving: _isSaving,
}: ScheduleTableSectionProps) {
  const [modalOpen, setModalOpen] = useState(false);

  const handleModalSave = useCallback(
    (data: {
      name: string;
      startTime: string;
      endTime: string;
      breakTime: string;
    }) => {
      if (!schedule) {
        const payload: WorkingSchedule = {
          workingDays: formWorkingDays,
          shiftType: data.name,
          startTime: data.startTime,
          endTime: data.endTime,
          weeklyOffType: "Saturday + Sunday",
          customWeeklyOffDays: [],
        };
        onSave(payload);
      } else {
        const payload: WorkingSchedule = {
          ...schedule,
          shiftType: data.name,
          startTime: data.startTime,
          endTime: data.endTime,
        };
        onSave(payload);
      }
      setModalOpen(false);
    },
    [schedule, formWorkingDays, onSave],
  );

  const hasSchedule =
    schedule !== null &&
    schedule.shiftType.length > 0 &&
    schedule.startTime.length > 0 &&
    schedule.endTime.length > 0;
  const badgeBg =
    hasSchedule && schedule ? getBadge(schedule.shiftType).bg : "";
  const badgeText =
    hasSchedule && schedule ? getBadge(schedule.shiftType).text : "";
  const badgeLabel =
    hasSchedule && schedule ? getBadge(schedule.shiftType).label : "";

  return (
    <div className="rounded-[16px] border border-[#E5E7EB] bg-white">
      <div className="flex items-center justify-between border-b border-[#E5E7EB] px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF2FF]">
            <BriefcaseBusiness
              className="h-[18px] w-[18px] text-[#4F46E5]"
              strokeWidth={1.8}
            />
          </div>
          <div>
            <h3 className="text-[14px] font-semibold text-[#111827]">
              Working Schedule
            </h3>
            <p className="text-[11px] text-[#6B7280]">
              Manage organization shift schedules.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#030526] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#1a1d30] focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:ring-offset-1"
        >
          <Plus className="h-4 w-4" strokeWidth={1.8} />
          {hasSchedule ? "Edit Schedule" : "Add Schedule"}
        </button>
      </div>

      {!hasSchedule ? (
        <div className="flex flex-col items-center gap-4 py-16">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F3F4F6]">
            <CalendarClock
              className="h-7 w-7 text-[#9CA3AF]"
              strokeWidth={1.5}
            />
          </div>
          <div className="text-center">
            <p className="text-[15px] font-semibold text-[#111827]">
              No Working Schedule Yet
            </p>
            <p className="mt-1.5 max-w-[320px] text-[12px] leading-relaxed text-[#6B7280]">
              Create your organization&apos;s first working schedule to define
              employee shift timings.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="mt-1 inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D9DBEA] bg-white px-4 text-[13px] font-medium text-[#374151] transition-colors hover:bg-gray-50"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.8} />
            Create Schedule
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-[#F8FAFC]">
                <th className="h-12 px-5 text-left text-[12px] font-semibold text-[#374151]">
                  Shift
                </th>
                <th className="h-12 px-5 text-left text-[12px] font-semibold text-[#374151]">
                  Start
                </th>
                <th className="h-12 px-5 text-left text-[12px] font-semibold text-[#374151]">
                  End
                </th>
                <th className="h-12 px-5 text-left text-[12px] font-semibold text-[#374151]">
                  Status
                </th>
                <th className="h-12 px-5 text-right text-[12px] font-semibold text-[#374151]">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-[#E5E7EB] transition-colors hover:bg-[#F9FAFB]">
                <td className="h-12 px-5">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`inline-flex h-[22px] items-center rounded-full px-2.5 text-[11px] font-medium ${badgeBg} ${badgeText}`}
                    >
                      {badgeLabel}
                    </span>
                    <span className="text-[13px] font-medium text-[#111827]">
                      {schedule.shiftType} Shift
                    </span>
                  </div>
                </td>
                <td className="h-12 px-5 text-[13px] text-[#374151]">
                  {formatTime(schedule.startTime)}
                </td>
                <td className="h-12 px-5 text-[13px] text-[#374151]">
                  {formatTime(schedule.endTime)}
                </td>
                <td className="h-12 px-5">
                  <span className="inline-flex h-[22px] items-center rounded-full bg-[#22C55E1A] px-2.5 text-[11px] font-medium text-[#16A34A]">
                    Active
                  </span>
                </td>
                <td className="h-12 px-5 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => setModalOpen(true)}
                      className="flex h-8 w-8 items-center justify-center rounded-md text-[#9CA3AF] transition-colors hover:bg-gray-100 hover:text-[#374151]"
                      title="Edit"
                    >
                      <SquarePen className="h-4 w-4" strokeWidth={1.8} />
                    </button>
                    {/* Delete action hidden — backend does not support deletion yet */}
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      <AddScheduleModal
        open={modalOpen}
        schedule={hasSchedule ? schedule : null}
        onClose={() => setModalOpen(false)}
        onSave={handleModalSave}
      />
    </div>
  );
}
