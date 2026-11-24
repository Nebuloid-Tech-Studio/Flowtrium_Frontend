// Shapes returned by Flowtrium's /organization/workzen/live-screens routes (backend WORKZEN_LIVE_SCREENS.md).
// UNTESTED against a running backend. The browser never sends an identity: only a numeric employee id and a session id.

export type LiveLinkState = "NOT_LINKED" | "PENDING" | "ACTIVE" | "REVOKING";

export interface LiveLink {
  state: LiveLinkState;
  linkedAt: string | null;
  requestExpiresAt: string | null;
}

export interface LiveScreensStatus {
  enabled: boolean;
  configured: boolean;
  connected: boolean;
  scopeGranted: boolean;
  link: LiveLink;
}

export type LiveAvailability =
  | "AVAILABLE"
  | "NOT_TRACKING"
  | "MONITORING_DISABLED"
  | "AGENT_OFFLINE"
  | "APP_UPDATE_REQUIRED";

export interface LiveEmployee {
  employeeId: number;
  displayName: string;
  availability: LiveAvailability | string;
}

export type LiveSessionStatus = "ACTIVE" | "STOPPING" | "ENDED";

export interface LiveSession {
  id: string;
  status: LiveSessionStatus;
  employee: { id: number; name: string };
  startedAt: string;
  expiresAt: string;
  endedAt: string | null;
  endReason: string | null;
  indicatorConfirmed: boolean;
}

export interface LiveTicket {
  ticket: string;
  expiresAt: string;
  /** WorkZen's relay. The browser sends {"type":"authenticate","ticket":...} as its first message. */
  websocketUrl: string;
}

export interface LiveLinkRequest {
  /** WorkZen's approval URL. Open it exactly as returned. It carries a one-time secret: never store or log it. */
  approvalUrl: string;
  expiresAt: string;
}

/** A failed request. `code` is one of the backend's fixed codes (for example LINK_REQUIRED) or "NETWORK". */
export class LiveScreensRequestError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly status: number = 0,
  ) {
    super(message);
    this.name = "LiveScreensRequestError";
  }
}
