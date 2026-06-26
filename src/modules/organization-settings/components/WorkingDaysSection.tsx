"use client";

import { CalendarDays } from "lucide-react";
import { type UseFormReturn, useController } from "react-hook-form";
import type { WorkingScheduleFormValues } from "../schemas/working-schedule.schema";

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export default function WorkingDaysSection({
  form,
}: {
  form: UseFormReturn<WorkingScheduleFormValues>;
}) {
  const { field, fieldState } = useController({
    control: form.control,
    name: "workingDays",
  });

  const workingDays = field.value;

  function toggleDay(day: string) {
    if (workingDays.includes(day)) {
      if (workingDays.length <= 1) return;
      field.onChange(workingDays.filter((d) => d !== day));
    } else {
      field.onChange([...workingDays, day]);
    }
  }

  return (
    <div className="flex flex-col rounded-[16px] border border-[#E5E7EB] bg-white p-5">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF2FF]">
          <CalendarDays
            className="h-[18px] w-[18px] text-[#4F46E5]"
            strokeWidth={1.8}
          />
        </div>
        <div>
          <h4 className="text-[14px] font-semibold text-[#111827]">
            Working Days
          </h4>
          <p className="text-[11px] text-[#6B7280]">
            Select the days considered working days.
          </p>
        </div>
      </div>

      <div className="space-y-[2px]">
        {DAYS.map((day) => {
          const checked = workingDays.includes(day);
          return (
            <label
              key={day}
              className="flex h-10 cursor-pointer items-center gap-3 rounded-[12px] px-[10px] transition-colors duration-150 hover:bg-[#F9FAFB]"
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => toggleDay(day)}
                className="h-4 w-4 rounded border-[#CBD5E1] text-[#4F46E5] accent-[#4F46E5] transition-all duration-150"
              />
              <span
                className={`text-[13px] transition-colors duration-150 ${
                  checked ? "font-medium text-[#111827]" : "text-[#374151]"
                }`}
              >
                {day}
              </span>
            </label>
          );
        })}
      </div>

      {fieldState.error?.message && (
        <div className="mt-4 rounded-md bg-[#EEF2FF] px-2.5 py-2">
          <p className="text-[11px] text-[#4F46E5]">
            {fieldState.error.message}
          </p>
        </div>
      )}
    </div>
  );
}
