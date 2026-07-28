import { z } from "zod";

export const workingScheduleSchema = z.object({
  workingDays: z
    .array(z.string())
    .min(1, "At least one working day must be selected."),
  shiftType: z.string(),
  startTime: z.string(),
  endTime: z.string(),
  weeklyOffType: z.string().min(1, "Weekly off type is required."),
  customWeeklyOffDays: z.array(z.string()),
});

export type WorkingScheduleFormValues = z.infer<typeof workingScheduleSchema>;
