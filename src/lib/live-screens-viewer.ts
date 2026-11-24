import {
  LiveScreensRequestError,
  type LiveSession,
  type LiveTicket,
} from "@/types/workzen-live-screens";

// The live viewer as a plain state machine with every outside dependency injected, so it can be tested without a
// browser. UNTESTED against a real WorkZen stream.
//
// What it guarantees
//  - A ticket is requested only after the session reports the employee's indicator as confirmed.
//  - The first message on the socket is {"type":"authenticate","ticket":...}. Every reconnect uses a NEW ticket.
//  - The stream does not outlive its permission: while it is open the session is re-read every POLL seconds, and the
//    socket is closed at once when the session is no longer ACTIVE, when the backend says the link or session is gone,
//    or after FAILURE_LIMIT failed checks in a row (fail closed: if Flowtrium cannot confirm, the screen is not shown).
//  - Tickets and frames are never stored: frames live only as object URLs that are revoked as soon as they are replaced.
//  - Nothing is logged.

export const MONITOR_INTERVAL_MS = 5_000;
export const INDICATOR_POLL_MS = 2_000;
export const INDICATOR_WAIT_MS = 60_000;
export const HANDSHAKE_TIMEOUT_MS = 10_000;
export const FAILURE_LIMIT = 3;
export const MAX_RECONNECTS = 2;

export type ViewerPhase =
  | "idle"
  | "starting"
  | "waiting-indicator"
  | "connecting"
  | "streaming"
  | "stopping"
  | "ended"
  | "error";

export interface ViewerState {
  phase: ViewerPhase;
  employeeId: number | null;
  sessionId: string | null;
  /** A plain-language line for the user. Never contains a ticket, a URL or provider text. */
  message: string | null;
  /** The backend's fixed error code when phase is "error". */
  errorCode: string | null;
  /** An object URL for the latest JPEG frame, or null. */
  frameUrl: string | null;
  indicatorConfirmed: boolean;
}

export interface ViewerApi {
  startSession(employeeId: number): Promise<LiveSession>;
  getSession(id: string): Promise<LiveSession>;
  issueTicket(id: string): Promise<LiveTicket>;
  stopSession(id: string): Promise<LiveSession>;
}

export interface SocketLike {
  binaryType: string;
  onopen: (() => void) | null;
  onmessage: ((event: { data: unknown }) => void) | null;
  onclose: ((event: { code?: number }) => void) | null;
  onerror: (() => void) | null;
  send(data: string): void;
  close(): void;
}

export interface ViewerTimers {
  setTimeout(fn: () => void, ms: number): unknown;
  clearTimeout(handle: unknown): void;
  setInterval(fn: () => void, ms: number): unknown;
  clearInterval(handle: unknown): void;
}

export interface ViewerDeps {
  api: ViewerApi;
  createSocket(url: string): SocketLike;
  createObjectUrl(blob: Blob): string;
  revokeObjectUrl(url: string): void;
  timers: ViewerTimers;
  now(): number;
}

/** What the user is told for each fixed backend code. Provider text never reaches the screen. */
const MESSAGES: Record<string, string> = {
  LIVE_SCREENS_DISABLED: "Live screens are not available for your organization.",
  WORKZEN_NOT_CONNECTED: "WorkZen is not connected for your organization.",
  SCOPE_MISSING: "Live-screen permission has not been granted to WorkZen yet.",
  LINK_REQUIRED: "Link your WorkZen owner account first.",
  LINK_LAPSED: "Reconnecting to WorkZen. Try again in a few seconds.",
  LINK_PENDING_APPROVAL: "The WorkZen owner has not approved the link yet.",
  LINK_EXPIRED: "That link request expired. Start the link again.",
  LINK_FAILED: "The link could not be completed. Start again.",
  ALREADY_LINKED: "Your WorkZen owner account is already linked.",
  REVOCATION_PENDING: "Your WorkZen link is being withdrawn.",
  WORKZEN_OWNER_REQUIRED: "Only a WorkZen owner can be linked for live screens.",
  WORKZEN_OWNER_ALREADY_LINKED:
    "That WorkZen owner is already linked to another Flowtrium account.",
  MONITORING_POLICY_DISABLED:
    "Live screen viewing is switched off in WorkZen for this organization.",
  POLICY_FORBIDS_VIEWING:
    "The WorkZen monitoring policy does not allow owners to view live screens.",
  EMPLOYEE_MONITORING_DISABLED: "Screen monitoring is switched off for this employee.",
  EMPLOYEE_ACKNOWLEDGEMENT_REQUIRED:
    "The employee has not yet acknowledged the monitoring policy.",
  EMPLOYEE_NOT_AVAILABLE: "This employee is not available for live viewing.",
  EMPLOYEE_APP_OFFLINE: "The employee's desktop app is not connected.",
  EMPLOYEE_APP_OUTDATED:
    "The employee's desktop app must be updated before their screen can be viewed.",
  EMPLOYEE_NOT_TRACKING: "The employee is not tracking time right now.",
  SESSION_IN_USE: "A live session is already running for this employee.",
  SESSION_NOT_FOUND: "That live session no longer exists.",
  SESSION_ENDED: "The live session has ended.",
  SESSION_STOPPING: "The live session is being stopped.",
  INDICATOR_NOT_CONFIRMED: "Waiting for the employee's on-screen indicator.",
  INDICATOR_TIMEOUT:
    "The employee's on-screen indicator did not appear, so viewing was cancelled.",
  RATE_LIMITED: "Too many requests. Try again in a moment.",
  WORKZEN_LIVE_DISABLED: "Live screens are not enabled on the WorkZen side.",
  WORKZEN_UNAVAILABLE: "WorkZen could not be reached. Try again.",
  WORKZEN_ERROR: "WorkZen could not complete the request.",
  FEATURE_LOCKED: "Tracking is not available for your organization.",
  NETWORK: "Could not reach Flowtrium. Check your connection and try again.",
  CONNECTION_LOST: "The connection to WorkZen was lost, so the stream was closed.",
  SCREEN_LIVE_TICKET_EXPIRED: "The viewing ticket expired.",
  SCREEN_LIVE_TICKET_INVALID: "The viewing ticket was not accepted.",
  SCREEN_LIVE_ACCESS_REVOKED: "Your access to this live screen was withdrawn.",
};

export function messageForLiveCode(code: string | null | undefined): string {
  return (
    (code && MESSAGES[code]) || "Live screens could not complete the request."
  );
}

/**
 * Codes that describe a passing condition, so the user may simply try again. LINK_LAPSED means WorkZen is waiting for
 * the next link renewal. None of these is ever treated as permission: an open stream does not survive them.
 */
const RETRYABLE_CODES = new Set([
  "LINK_LAPSED",
  "WORKZEN_UNAVAILABLE",
  "RATE_LIMITED",
  "NETWORK",
  "CONNECTION_LOST",
]);

export function isRetryable(code: string | null | undefined): boolean {
  return !!code && RETRYABLE_CODES.has(code);
}

/** Backend codes that mean permission is gone: the stream must close at once and not be retried. */
const REVOKED_CODES = new Set([
  "LINK_REQUIRED",
  "REVOCATION_PENDING",
  "WORKZEN_OWNER_REQUIRED",
  "SESSION_NOT_FOUND",
  "SESSION_ENDED",
  "SESSION_STOPPING",
  "WORKZEN_NOT_CONNECTED",
  "SCOPE_MISSING",
  "FEATURE_LOCKED",
  "LIVE_SCREENS_DISABLED",
  "MONITORING_POLICY_DISABLED",
  "POLICY_FORBIDS_VIEWING",
]);

function codeOf(error: unknown): string {
  return error instanceof LiveScreensRequestError ? error.code : "NETWORK";
}

function statusOf(error: unknown): number {
  return error instanceof LiveScreensRequestError ? error.status : 0;
}

/** True when an error from the monitor check means permission is gone (as opposed to a passing failure). */
export function isRevocation(error: unknown): boolean {
  const status = statusOf(error);
  return (
    REVOKED_CODES.has(codeOf(error)) ||
    status === 401 ||
    status === 403 ||
    status === 404
  );
}

const INITIAL: ViewerState = {
  phase: "idle",
  employeeId: null,
  sessionId: null,
  message: null,
  errorCode: null,
  frameUrl: null,
  indicatorConfirmed: false,
};

type Outcome = "ended" | "dropped";

export class LiveViewer {
  private state: ViewerState = { ...INITIAL };
  private listeners = new Set<(state: ViewerState) => void>();
  private run = 0;
  private socket: SocketLike | null = null;
  private monitor: unknown = null;
  private handshake: unknown = null;
  private checking = false;
  private failures = 0;
  private resolveSocket: ((outcome: Outcome) => void) | null = null;

  constructor(private readonly deps: ViewerDeps) {}

  getState(): ViewerState {
    return this.state;
  }

  subscribe(listener: (state: ViewerState) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /** Starts viewing. Does nothing while a view is already running. */
  async start(employeeId: number): Promise<void> {
    if (this.isBusy()) return;
    const run = ++this.run;
    this.failures = 0;
    this.set({
      ...INITIAL,
      phase: "starting",
      employeeId,
      message: "Starting a live session…",
    });
    try {
      const session = await this.deps.api.startSession(employeeId);
      if (!this.current(run)) {
        void this.deps.api.stopSession(session.id).catch(() => undefined);
        return;
      }
      this.set({
        sessionId: session.id,
        phase: "waiting-indicator",
        message: messageForLiveCode("INDICATOR_NOT_CONFIRMED"),
        indicatorConfirmed: session.indicatorConfirmed,
      });
      await this.awaitIndicator(run, session);
      if (!this.current(run)) return;
      await this.stream(run);
    } catch (error) {
      this.fail(run, error);
    }
  }

  /** The user pressed Stop Viewing. */
  async stop(): Promise<void> {
    const { sessionId } = this.state;
    if (!this.isBusy()) return;
    this.run += 1; // invalidates anything still in flight
    this.set({ phase: "stopping", message: "Stopping…" });
    this.teardown();
    if (sessionId) await this.deps.api.stopSession(sessionId).catch(() => undefined);
    this.set({ phase: "ended", message: "Viewing stopped.", sessionId: null });
  }

  /** The component is going away: close everything and tell WorkZen to stop, without waiting. */
  dispose(): void {
    const { sessionId } = this.state;
    const wasBusy = this.isBusy();
    this.run += 1;
    this.teardown();
    this.listeners.clear();
    if (wasBusy && sessionId) void this.deps.api.stopSession(sessionId).catch(() => undefined);
  }

  // ---------------------------------------------------------------------------------------------------------------

  private isBusy(): boolean {
    const { phase } = this.state;
    return phase !== "idle" && phase !== "ended" && phase !== "error";
  }

  private current(run: number): boolean {
    return this.run === run;
  }

  private set(patch: Partial<ViewerState>): void {
    this.state = { ...this.state, ...patch };
    for (const listener of [...this.listeners]) listener(this.state);
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => {
      this.deps.timers.setTimeout(resolve, ms);
    });
  }

  /** Polls the session until WorkZen reports the employee's indicator as confirmed. */
  private async awaitIndicator(run: number, first: LiveSession): Promise<void> {
    const deadline = this.deps.now() + INDICATOR_WAIT_MS;
    let session = first;
    while (!session.indicatorConfirmed) {
      if (session.status !== "ACTIVE") throw new LiveScreensRequestError("SESSION_ENDED", MESSAGES.SESSION_ENDED, 409);
      if (this.deps.now() >= deadline) {
        throw new LiveScreensRequestError("INDICATOR_TIMEOUT", MESSAGES.INDICATOR_TIMEOUT, 408);
      }
      await this.sleep(INDICATOR_POLL_MS);
      if (!this.current(run)) return;
      session = await this.deps.api.getSession(session.id);
      if (!this.current(run)) return;
    }
    this.set({ indicatorConfirmed: true });
  }

  private async stream(run: number): Promise<void> {
    const sessionId = this.state.sessionId;
    if (!sessionId) return;
    this.startMonitor(run, sessionId);

    for (let attempt = 0; ; attempt += 1) {
      this.set({ phase: "connecting", message: "Connecting to the live screen…" });
      // A ticket is requested only now, and a new one for every connection.
      const ticket = await this.deps.api.issueTicket(sessionId);
      if (!this.current(run)) return;
      const outcome = await this.openSocket(run, ticket);
      if (!this.current(run) || outcome === "ended") return;
      if (attempt >= MAX_RECONNECTS) {
        this.finish(run, "error", "CONNECTION_LOST");
        return;
      }
      // The socket dropped without the stream being ended. Only reconnect if the session is still allowed.
      const session = await this.deps.api.getSession(sessionId);
      if (!this.current(run)) return;
      if (session.status !== "ACTIVE") {
        this.finish(run, "ended", "SESSION_ENDED");
        return;
      }
      if (!session.indicatorConfirmed) {
        this.finish(run, "ended", "INDICATOR_NOT_CONFIRMED");
        return;
      }
    }
  }

  private openSocket(run: number, ticket: LiveTicket): Promise<Outcome> {
    return new Promise<Outcome>((resolve) => {
      const socket = this.deps.createSocket(ticket.websocketUrl);
      this.socket = socket;
      this.resolveSocket = resolve;
      socket.binaryType = "blob";

      const settle = (outcome: Outcome) => {
        if (this.socket === socket) this.clearHandshake();
        resolve(outcome);
      };

      this.handshake = this.deps.timers.setTimeout(() => {
        if (this.current(run) && this.socket === socket) {
          this.closeSocket();
          settle("dropped");
        }
      }, HANDSHAKE_TIMEOUT_MS);

      socket.onopen = () => {
        if (!this.current(run)) return;
        // The ticket goes out exactly once, as the first message.
        socket.send(JSON.stringify({ type: "authenticate", ticket: ticket.ticket }));
      };

      socket.onmessage = (event) => {
        if (!this.current(run) || this.socket !== socket) return;
        const data = event.data;
        if (typeof data === "string") {
          this.onControl(run, data, settle);
          return;
        }
        const blob = toBlob(data);
        if (blob) this.showFrame(blob);
      };

      socket.onerror = () => undefined; // the close event follows and decides

      socket.onclose = () => {
        if (this.socket === socket) this.socket = null;
        this.clearHandshake();
        settle(this.current(run) ? "dropped" : "ended");
      };
    });
  }

  private onControl(run: number, text: string, settle: (outcome: Outcome) => void): void {
    let message: { type?: unknown; reason?: unknown; code?: unknown };
    try {
      message = JSON.parse(text) as typeof message;
    } catch {
      return;
    }
    switch (message.type) {
      case "live.ready":
        this.clearHandshake();
        this.set({ message: "Connected. Waiting for the first frame…" });
        return;
      case "live.indicator":
        this.set({ indicatorConfirmed: true });
        return;
      case "live.started":
        this.set({ phase: "streaming", message: null });
        return;
      case "live.ended":
        this.finish(run, "ended", "SESSION_ENDED");
        settle("ended");
        return;
      case "live.error": {
        const code = typeof message.code === "string" ? message.code : "WORKZEN_ERROR";
        if (code === "SCREEN_LIVE_TICKET_EXPIRED" || code === "SCREEN_LIVE_TICKET_INVALID") {
          // A ticket cannot be reused: close and let the loop ask for a new one.
          this.closeSocket();
          settle("dropped");
          return;
        }
        this.finish(run, "error", code);
        settle("ended");
        return;
      }
      default:
    }
  }

  private showFrame(blob: Blob): void {
    const previous = this.state.frameUrl;
    const url = this.deps.createObjectUrl(blob);
    this.set({ frameUrl: url, phase: "streaming", message: null });
    if (previous) this.deps.revokeObjectUrl(previous);
  }

  private startMonitor(run: number, sessionId: string): void {
    this.stopMonitor();
    this.monitor = this.deps.timers.setInterval(() => {
      void this.check(run, sessionId);
    }, MONITOR_INTERVAL_MS);
  }

  /** One permission check while the stream is open. Fails closed. */
  private async check(run: number, sessionId: string): Promise<void> {
    if (!this.current(run) || this.checking) return;
    this.checking = true;
    try {
      const session = await this.deps.api.getSession(sessionId);
      if (!this.current(run)) return;
      this.failures = 0;
      if (session.status !== "ACTIVE") this.endNow(run, "ended", "SESSION_ENDED");
    } catch (error) {
      if (!this.current(run)) return;
      if (isRevocation(error)) {
        this.endNow(run, "ended", codeOf(error));
        return;
      }
      this.failures += 1;
      if (this.failures >= FAILURE_LIMIT) this.endNow(run, "error", "CONNECTION_LOST");
    } finally {
      this.checking = false;
    }
  }

  /** Closes the stream immediately, because permission is gone or cannot be confirmed. */
  private endNow(run: number, phase: "ended" | "error", code: string): void {
    const sessionId = this.state.sessionId;
    const resolve = this.resolveSocket;
    this.finish(run, phase, code);
    resolve?.("ended");
    if (sessionId) void this.deps.api.stopSession(sessionId).catch(() => undefined);
  }

  private fail(run: number, error: unknown): void {
    if (!this.current(run)) return;
    const sessionId = this.state.sessionId;
    this.finish(run, "error", codeOf(error));
    if (sessionId) void this.deps.api.stopSession(sessionId).catch(() => undefined);
  }

  private finish(run: number, phase: "ended" | "error", code: string): void {
    if (!this.current(run)) return;
    this.run += 1;
    this.teardown();
    this.set({
      phase,
      errorCode: phase === "error" ? code : null,
      message: messageForLiveCode(code),
      sessionId: null,
    });
  }

  private clearHandshake(): void {
    if (this.handshake !== null) {
      this.deps.timers.clearTimeout(this.handshake);
      this.handshake = null;
    }
  }

  private stopMonitor(): void {
    if (this.monitor !== null) {
      this.deps.timers.clearInterval(this.monitor);
      this.monitor = null;
    }
  }

  private closeSocket(): void {
    const socket = this.socket;
    this.socket = null;
    if (!socket) return;
    socket.onopen = null;
    socket.onmessage = null;
    socket.onerror = null;
    socket.onclose = null;
    try {
      socket.close();
    } catch {
      // already closed
    }
  }

  private teardown(): void {
    this.stopMonitor();
    this.clearHandshake();
    this.closeSocket();
    this.resolveSocket = null;
    const url = this.state.frameUrl;
    if (url) {
      this.deps.revokeObjectUrl(url);
      this.state = { ...this.state, frameUrl: null };
    }
  }
}

function toBlob(data: unknown): Blob | null {
  if (typeof Blob !== "undefined" && data instanceof Blob) return data;
  if (data instanceof ArrayBuffer) return new Blob([data], { type: "image/jpeg" });
  return null;
}
