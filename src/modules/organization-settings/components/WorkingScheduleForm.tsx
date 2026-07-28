"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Loader2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { cn } from "@/lib/utils";
import {
  type WorkingScheduleFormValues,
  workingScheduleSchema,
} from "../schemas/working-schedule.schema";
import type { WorkingSchedule } from "../types/working-schedule.types";
import { updateWorkingDays } from "../api/updateWorkingDays";
import AttendanceRulesSection from "./AttendanceRulesSection";
import ScheduleTableSection from "./ScheduleTableSection";
import WorkingDaysSection from "./WorkingDaysSection";

const EMPTY_VALUES: WorkingScheduleFormValues = {
  workingDays: [],
  shiftType: "",
  startTime: "",
  endTime: "",
  weeklyOffType: "Saturday + Sunday",
  customWeeklyOffDays: [],
};

export default function WorkingScheduleForm({
  schedule,
  workingDays,
  onSave,
  isSaving,
  saveError,
}: {
  schedule: WorkingSchedule | null;
  workingDays: string[];
  onSave: (data: WorkingSchedule) => void;
  isSaving?: boolean;
  saveError?: string | null;
}) {
  const [localSaveSuccess, setLocalSaveSuccess] = useState(false);
  const initialValuesRef = useRef<WorkingScheduleFormValues | null>(null);

  const computedInitial = useMemo<WorkingScheduleFormValues>(
    () =>
      schedule
        ? {
            workingDays: schedule.workingDays,
            shiftType: schedule.shiftType,
            startTime: schedule.startTime,
            endTime: schedule.endTime,
            weeklyOffType: schedule.weeklyOffType,
            customWeeklyOffDays: schedule.customWeeklyOffDays,
          }
        : {
            ...EMPTY_VALUES,
            workingDays:
              workingDays.length > 0 ? workingDays : EMPTY_VALUES.workingDays,
          },
    [schedule, workingDays],
  );

  if (!initialValuesRef.current) {
    initialValuesRef.current = computedInitial;
  }

  const form = useForm<WorkingScheduleFormValues>({
    resolver: zodResolver(workingScheduleSchema),
    defaultValues: initialValuesRef.current,
  });

  useEffect(() => {
    initialValuesRef.current = computedInitial;
    form.reset(computedInitial);
    setLocalSaveSuccess(false);
  }, [computedInitial, form.reset]);

  const watchedValues = form.watch();
  const formWorkingDays = watchedValues.workingDays;
  const isDirty = useMemo(() => {
    const iv = initialValuesRef.current ?? EMPTY_VALUES;
    return (
      watchedValues.workingDays.join() !== iv.workingDays.join() ||
      watchedValues.shiftType !== iv.shiftType ||
      watchedValues.startTime !== iv.startTime ||
      watchedValues.endTime !== iv.endTime ||
      watchedValues.weeklyOffType !== iv.weeklyOffType ||
      watchedValues.customWeeklyOffDays.join() !== iv.customWeeklyOffDays.join()
    );
  }, [watchedValues]);

  const shouldDisable = (!isDirty && !localSaveSuccess) || (isSaving ?? false);

  const handleSubmit = useCallback(
    async (values: WorkingScheduleFormValues) => {
      setLocalSaveSuccess(false);
      try {
        const hasScheduleConfig = values.shiftType && values.startTime && values.endTime;
        if (!schedule && !hasScheduleConfig) {
          await updateWorkingDays(values.workingDays);
        } else {
          await onSave(values);
        }
        setLocalSaveSuccess(true);
        setTimeout(() => setLocalSaveSuccess(false), 2000);
      } catch {
        // error handled via saveError from parent
      }
    },
    [schedule, onSave],
  );

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-8">
      {/* Section One: Configuration */}
      <section>
        <div className="mb-5 flex items-start justify-between">
          <div>
            <h2 className="text-[16px] font-semibold text-[#111827]">
              Configuration
            </h2>
            <p className="mt-[2px] text-[12px] text-[#6B7280]">
              Configure working days and attendance defaults for your
              organization.
            </p>
          </div>
          <button
            type="submit"
            disabled={shouldDisable}
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-lg border px-4 text-[13px] font-medium transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:ring-offset-1",
              localSaveSuccess
                ? "border-[#10B981] bg-[#10B981] text-white"
                : "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D] hover:bg-[#DCFCE7]",
              shouldDisable && "cursor-not-allowed opacity-50",
            )}
          >
            {isSaving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Check className="h-4 w-4" strokeWidth={2} />
            )}
            {isSaving
              ? "Saving..."
              : localSaveSuccess
                ? "Saved"
                : "Save Changes"}
          </button>
        </div>

        {saveError && (
          <p className="mb-4 text-xs text-[#EF4444]">{saveError}</p>
        )}

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <WorkingDaysSection form={form} />
          <AttendanceRulesSection />
        </div>
      </section>

      {/* Section Two: Schedules */}
      <section>
        <ScheduleTableSection
          schedule={schedule}
          formWorkingDays={formWorkingDays}
          onSave={onSave}
          isSaving={isSaving}
        />
      </section>
    </form>
  );
}
