"use client";

import { AlarmClock } from "lucide-react";
import { useState } from "react";

const gracePeriodOptions = [
  { value: "5", label: "5 Minutes" },
  { value: "10", label: "10 Minutes" },
  { value: "15", label: "15 Minutes" },
  { value: "20", label: "20 Minutes" },
  { value: "30", label: "30 Minutes" },
];

const minHoursOptions = [
  { value: "4", label: "4 Hours" },
  { value: "6", label: "6 Hours" },
  { value: "8", label: "8 Hours" },
  { value: "9", label: "9 Hours" },
  { value: "10", label: "10 Hours" },
];

// TODO: Connect to Attendance API when available.
// These fields are UI-only placeholders until the /organization/attendance
// endpoint is implemented. They are stored in local state only.
export default function AttendanceRulesSection() {
  const [gracePeriod, setGracePeriod] = useState("15");
  const [minHours, setMinHours] = useState("8");
  const [allowOvertime, setAllowOvertime] = useState(true);
  const [autoMarkAbsent, setAutoMarkAbsent] = useState(false);

  return (
    <div className="flex flex-col rounded-[16px] border border-[#E5E7EB] bg-white p-5">
      <div className="mb-5 flex items-start gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF2FF]">
          <AlarmClock
            className="h-[18px] w-[18px] text-[#4F46E5]"
            strokeWidth={1.8}
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h4 className="text-[14px] font-semibold text-[#111827]">
              Attendance Rules
            </h4>
            <span className="inline-flex h-[18px] items-center rounded-full border border-[#E0E7FF] bg-[#EEF2FF] px-2 text-[10px] font-medium text-[#4F46E5]">
              Preview
            </span>
          </div>
          <p className="text-[11px] text-[#6B7280]">
            Configure attendance defaults and organization working rules.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="mb-[6px] block text-[12px] font-medium text-[#374151]">
            Late Arrival Grace Period
          </label>
          <select
            value={gracePeriod}
            onChange={(e) => setGracePeriod(e.target.value)}
            className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#111827] outline-none transition-all duration-150 focus:border-[#4F46E5] focus:ring-1 focus:ring-[#4F46E5]/20"
          >
            {gracePeriodOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-[6px] block text-[12px] font-medium text-[#374151]">
            Minimum Working Hours
          </label>
          <select
            value={minHours}
            onChange={(e) => setMinHours(e.target.value)}
            className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#111827] outline-none transition-all duration-150 focus:border-[#4F46E5] focus:ring-1 focus:ring-[#4F46E5]/20"
          >
            {minHoursOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="border-t border-[#E5E7EB]" />

        <label className="flex h-10 cursor-pointer items-center justify-between rounded-[12px] px-[10px] transition-colors duration-150 hover:bg-[#F9FAFB]">
          <span className="text-[13px] text-[#374151]">Allow Overtime</span>
          <button
            type="button"
            role="switch"
            aria-checked={allowOvertime}
            onClick={() => setAllowOvertime(!allowOvertime)}
            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:ring-offset-1 ${
              allowOvertime ? "bg-[#4F46E5]" : "bg-[#D1D5DB]"
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow transition-transform duration-200 ${
                allowOvertime ? "translate-x-4" : "translate-x-0"
              }`}
            />
          </button>
        </label>

        <label className="flex h-10 cursor-pointer items-center justify-between rounded-[12px] px-[10px] transition-colors duration-150 hover:bg-[#F9FAFB]">
          <span className="text-[13px] text-[#374151]">Auto Mark Absent</span>
          <button
            type="button"
            role="switch"
            aria-checked={autoMarkAbsent}
            onClick={() => setAutoMarkAbsent(!autoMarkAbsent)}
            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:ring-offset-1 ${
              autoMarkAbsent ? "bg-[#4F46E5]" : "bg-[#D1D5DB]"
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow transition-transform duration-200 ${
                autoMarkAbsent ? "translate-x-4" : "translate-x-0"
              }`}
            />
          </button>
        </label>
      </div>

      <div className="mt-4 rounded-md bg-[#FEFCE8] px-2.5 py-2">
        <p className="text-[11px] text-[#A16207]">
          Attendance rule fields are placeholders until the attendance API is
          available.
        </p>
      </div>
    </div>
  );
}
