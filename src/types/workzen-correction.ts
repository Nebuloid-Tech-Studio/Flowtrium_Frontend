/** Shapes returned by Flowtrium's WorkZen correction endpoint. Values are WorkZen's own. */

export interface WorkzenPage {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface WorkzenCorrectionBreak {
  startedAt: string;
  endedAt: string;
  durationSeconds: number;
}

export type WorkzenCorrectionType = "CREATE_SESSION" | "UPDATE_SESSION";
export type WorkzenCorrectionStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface WorkzenCorrection {
  id: string;
  requestType: WorkzenCorrectionType;
  workDate: string;
  requestedStartedAt: string;
  requestedEndedAt: string;
  requestedBreaks: WorkzenCorrectionBreak[];
  reason: string;
  status: WorkzenCorrectionStatus;
  reviewedAt: string | null;
  reviewerNote: string | null;
  rejectionReason: string | null;
  createdAt: string;
}

export type MyWorkzenCorrections =
  | { mapped: false }
  | { mapped: true; items: WorkzenCorrection[]; meta: WorkzenPage };

// Error codes and the error class are intentionally NOT redeclared here — see the same note in
// workzen-leave.ts / workzen-holiday.ts. WorkzenNotice.tsx checks `error instanceof WorkzenRequestError`
// against the one class in workzen-attendance.ts; every WorkZen-backed service must import and throw it.
export { WorkzenRequestError, type WorkzenErrorCode } from "./workzen-attendance";
