/** Shapes returned by Flowtrium's WorkZen leave endpoint. Values are WorkZen's own. */

export interface WorkzenPage {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface WorkzenLeaveType {
  id: string;
  name: string;
  isPaid: boolean;
  requiresBalance: boolean;
}

export interface WorkzenLeaveBalance {
  id: string;
  leaveTypeId: string;
  periodStart: string;
  periodEnd: string;
  availableBalance: number;
  breakdown: {
    entitled: number;
    accrued: number;
    adjustments: number;
    carriedForward: number;
    approvedConsumed: number;
    pendingReserved: number;
    available: number;
  };
  leaveType?: WorkzenLeaveType;
}

export interface WorkzenLeaveBalances {
  externalEmployeeId: string;
  employee: { id: string; name: string; email: string } | null;
  timezone: string;
  balances: WorkzenLeaveBalance[];
}

export type WorkzenLeaveRequestStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED"
  | "CANCELLATION_REQUESTED";

export interface WorkzenLeaveRequest {
  id: string;
  employeeId: string;
  leaveTypeId: string;
  startDate: string;
  endDate: string;
  startHalfDay: boolean;
  endHalfDay: boolean;
  units: number;
  reason: string | null;
  status: WorkzenLeaveRequestStatus;
  submittedAt: string;
  reviewedAt: string | null;
  reviewerNote: string | null;
  rejectionReason: string | null;
  cancellationReason: string | null;
  leaveType?: WorkzenLeaveType;
}

export type MyWorkzenLeave =
  | { mapped: false }
  | {
      mapped: true;
      balances: WorkzenLeaveBalances;
      requests: { items: WorkzenLeaveRequest[]; meta: WorkzenPage };
    };

// Error codes and the error class are intentionally NOT redeclared here. WorkzenNotice.tsx checks
// `error instanceof WorkzenRequestError` against the single class in workzen-attendance.ts; a second,
// structurally-identical class from this file would fail that check and silently fall back to a
// generic message. Every WorkZen-backed service in this app must import and throw that one class.
export { WorkzenRequestError, type WorkzenErrorCode } from "./workzen-attendance";
