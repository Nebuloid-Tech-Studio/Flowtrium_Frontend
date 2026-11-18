export type EntryStatus = "PENDING" | "APPROVED" | "REJECTED";
export type EntryWorkMode = "WFO" | "WFH" | "ON_SITE";

export interface AttendanceEntryRequest {
  id: string;
  employeeId: number;
  employeeName: string | null;
  startedAt: string;
  endedAt: string;
  workMode: EntryWorkMode;
  reason: string;
  status: EntryStatus;
  decidedBy: number | null;
  decidedAt: string | null;
  decisionNote: string | null;
  sessionId: string | null;
  createdAt: string;
}

export interface EntryRequestInput {
  startedAt: string;
  endedAt: string;
  workMode: EntryWorkMode;
  reason: string;
}
