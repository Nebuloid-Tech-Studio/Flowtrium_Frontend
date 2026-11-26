/** Shapes returned by Flowtrium's WorkZen attendance endpoints. Values are WorkZen's own. */

export interface WorkzenPage {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface WorkzenBreak {
  id: string;
  startedAt: string;
  endedAt: string | null;
  status: string;
  durationSeconds: number;
}

export interface WorkzenSession {
  externalEmployeeId: string;
  sessionId: string;
  employee: { id: string; name?: string; email?: string } | null;
  startedAt: string;
  endedAt: string | null;
  status: string;
  source: string;
  durationSeconds: number;
  breakSeconds: number;
  workingSeconds: number;
  activeBreak: unknown | null;
  /** WorkZen's heartbeat freshness for this session. An open session that is not fresh is stale, not working. */
  heartbeatFresh?: boolean;
  breaks: WorkzenBreak[];
}

export interface WorkzenSessionsResponse {
  items: WorkzenSession[];
  meta: WorkzenPage;
  from: string;
  to: string;
  timezone: string;
}

export interface WorkzenSummaryPeriod {
  periodStart: string;
  periodEnd: string;
  workedSeconds: number;
  breakSeconds: number;
  sessionCount: number;
  activeDays: number;
  daysIncluded: number;
  firstStartedAt: string | null;
  lastEndedAt: string | null;
}

export interface WorkzenSummary {
  externalEmployeeId: string | null;
  mappedEmployeeCount?: number;
  period: "daily" | "monthly";
  from: string;
  to: string;
  timezone: string;
  totals: {
    workedSeconds: number;
    breakSeconds: number;
    sessionCount: number;
    activeDays: number;
  };
  periods: WorkzenSummaryPeriod[];
}

export interface WorkzenTodayStatus {
  externalEmployeeId: string;
  employee: { id: string; name: string; email: string } | null;
  status: "OFFLINE" | "WORKING" | "ON_BREAK";
  session: WorkzenSession | null;
  serverTime: string;
}

export type MyWorkzenAttendance =
  | { mapped: false }
  | {
      mapped: true;
      today: WorkzenTodayStatus;
      sessions: { items: WorkzenSession[]; meta: WorkzenPage };
      summary: WorkzenSummary;
      from: string;
      to: string;
      timezone: string;
    };

/**
 * Idle time per mapped employee for a date range, as WorkZen reports it (GET /attendance/idle). `idleSeconds` is the
 * total idle time inside the range. WorkZen does not say whether the employee is idle at this moment.
 */
export interface WorkzenIdleResponse {
  externalEmployeeId: string | null;
  from: string;
  to: string;
  timezone: string;
  totalIdleSeconds: number;
  employees: Array<{
    externalEmployeeId: string;
    employee: { id: string; name?: string; email?: string } | null;
    idleSeconds: number;
    intervalCount: number;
  }>;
}

/** Error codes returned by Flowtrium's WorkZen routes (see workzen.routes / workzen-connection.service). */
export type WorkzenErrorCode =
  | "not_connected"
  | "reauth_required"
  | "insufficient_scope"
  | "employee_not_mapped"
  | "rate_limited"
  | "provider_unavailable"
  | "client_rejected"
  | "provider_error"
  | "revocation_failed"
  | "network";

export class WorkzenRequestError extends Error {
  constructor(
    public readonly code: WorkzenErrorCode | string,
    message: string,
  ) {
    super(message);
    this.name = "WorkzenRequestError";
  }
}
