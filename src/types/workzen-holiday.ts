/** Shapes returned by Flowtrium's WorkZen holiday endpoint. Values are WorkZen's own. */

export interface WorkzenHoliday {
  id: string;
  holidayDate: string;
  name: string;
  category: string;
  duration: string;
  description: string | null;
}

export interface WorkzenHolidays {
  externalEmployeeId: string;
  employee: { id: string; name: string; email: string } | null;
  timezone: string;
  from: string;
  to: string;
  holidays: WorkzenHoliday[];
}

export type MyWorkzenHolidays =
  | { mapped: false }
  | { mapped: true; holidays: WorkzenHolidays };

// Error codes and the error class are intentionally NOT redeclared here — see the same note in
// workzen-leave.ts. WorkzenNotice.tsx checks `error instanceof WorkzenRequestError` against the one
// class in workzen-attendance.ts; every WorkZen-backed service in this app must import and throw it.
export { WorkzenRequestError, type WorkzenErrorCode } from "./workzen-attendance";
