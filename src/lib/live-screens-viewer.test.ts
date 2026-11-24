import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  FAILURE_LIMIT,
  HANDSHAKE_TIMEOUT_MS,
  INDICATOR_POLL_MS,
  INDICATOR_WAIT_MS,
  LiveViewer,
  MAX_RECONNECTS,
  MONITOR_INTERVAL_MS,
  isRetryable,
  isRevocation,
  messageForLiveCode,
  type SocketLike,
  type ViewerApi,
} from "@/lib/live-screens-viewer";
import {
  LiveScreensRequestError,
  type LiveSession,
  type LiveTicket,
} from "@/types/workzen-live-screens";

// Run with: node --test via tsx (see .github/workflows/live-screens-frontend-ci.yml). No browser is needed: the viewer
// takes every outside dependency as an argument, and these tests give it fakes.

class FakeClock {
  time = 0;
  private next = 1;
  private timers = new Map<number, { at: number; fn: () => void; every?: number }>();
  setTimeout = (fn: () => void, ms: number): unknown => {
    const id = this.next++;
    this.timers.set(id, { at: this.time + ms, fn });
    return id;
  };
  setInterval = (fn: () => void, ms: number): unknown => {
    const id = this.next++;
    this.timers.set(id, { at: this.time + ms, fn, every: ms });
    return id;
  };
  clearTimeout = (id: unknown): void => {
    this.timers.delete(id as number);
  };
  clearInterval = (id: unknown): void => {
    this.timers.delete(id as number);
  };
  get pending(): number {
    return this.timers.size;
  }
  /** Moves time forward, running timers in order and letting promises settle after each one. */
  async advance(ms: number): Promise<void> {
    const target = this.time + ms;
    for (;;) {
      const due = [...this.timers.entries()]
        .filter(([, t]) => t.at <= target)
        .sort((a, b) => a[1].at - b[1].at)[0];
      if (!due) break;
      const [id, timer] = due;
      this.time = timer.at;
      if (timer.every) timer.at += timer.every;
      else this.timers.delete(id);
      timer.fn();
      await flush();
    }
    this.time = target;
    await flush();
  }
}

async function flush(): Promise<void> {
  for (let i = 0; i < 20; i += 1) await Promise.resolve();
}

class FakeSocket implements SocketLike {
  binaryType = "arraybuffer";
  onopen: (() => void) | null = null;
  onmessage: ((event: { data: unknown }) => void) | null = null;
  onclose: ((event: { code?: number }) => void) | null = null;
  onerror: (() => void) | null = null;
  sent: string[] = [];
  closed = false;
  constructor(readonly url: string) {}
  send(data: string): void {
    this.sent.push(data);
  }
  close(): void {
    this.closed = true;
  }
  open(): void {
    this.onopen?.();
  }
  json(payload: Record<string, unknown>): void {
    this.onmessage?.({ data: JSON.stringify(payload) });
  }
  frame(): void {
    this.onmessage?.({ data: new Blob([new Uint8Array([0xff, 0xd8, 0xff, 0xd9])], { type: "image/jpeg" }) });
  }
  drop(): void {
    this.onclose?.({ code: 1006 });
  }
}

function session(overrides: Partial<LiveSession> = {}): LiveSession {
  return {
    id: "s-1",
    status: "ACTIVE",
    employee: { id: 42, name: "Asha" },
    startedAt: "2026-11-24T10:00:00.000Z",
    expiresAt: "2026-11-24T10:15:00.000Z",
    endedAt: null,
    endReason: null,
    indicatorConfirmed: false,
    ...overrides,
  };
}

function ticket(n: number): LiveTicket {
  return { ticket: `ticket-${n}`, expiresAt: "2026-11-24T10:01:00.000Z", websocketUrl: `wss://workzen.example.test/ws?n=${n}` };
}

function setup(options: { startedConfirmed?: boolean } = {}) {
  const clock = new FakeClock();
  const log: string[] = [];
  const sockets: FakeSocket[] = [];
  const urls = new Map<string, boolean>(); // url -> still alive
  let counter = 0;
  let tickets = 0;
  let getSession: () => Promise<LiveSession> = async () => session({ indicatorConfirmed: true });

  const api: ViewerApi = {
    startSession: async (id) => {
      log.push(`start:${id}`);
      return session({ indicatorConfirmed: options.startedConfirmed ?? false });
    },
    getSession: async () => {
      log.push("get");
      return getSession();
    },
    issueTicket: async () => {
      log.push("ticket");
      tickets += 1;
      return ticket(tickets);
    },
    stopSession: async () => {
      log.push("stop");
      return session({ status: "ENDED" });
    },
  };
  const viewer = new LiveViewer({
    api,
    createSocket: (url) => {
      const socket = new FakeSocket(url);
      sockets.push(socket);
      return socket;
    },
    createObjectUrl: () => {
      const url = `blob:frame-${++counter}`;
      urls.set(url, true);
      return url;
    },
    revokeObjectUrl: (url) => {
      urls.set(url, false);
    },
    timers: clock,
    now: () => clock.time,
  });
  return {
    viewer,
    clock,
    log,
    sockets,
    urls,
    setGetSession: (fn: () => Promise<LiveSession>) => {
      getSession = fn;
    },
    liveUrls: () => [...urls.entries()].filter(([, alive]) => alive).map(([url]) => url),
  };
}

/** Starts viewing and walks it to an open, authenticated, streaming socket. */
async function streaming(env: ReturnType<typeof setup>) {
  // start() only settles when the stream ends, so it is not awaited here.
  void env.viewer.start(42);
  await flush();
  await env.clock.advance(INDICATOR_POLL_MS);
  await flush();
  const socket = env.sockets[0];
  assert.ok(socket, "a socket was opened");
  socket.open();
  socket.json({ type: "live.ready" });
  socket.frame();
  await flush();
  return socket;
}

describe("starting a view", () => {
  it("asks for no ticket until the employee's indicator is confirmed", async () => {
    const env = setup();
    let polls = 0;
    env.setGetSession(async () => session({ indicatorConfirmed: ++polls >= 3 }));
    void env.viewer.start(42);
    await flush();
    assert.equal(env.viewer.getState().phase, "waiting-indicator");
    await env.clock.advance(INDICATOR_POLL_MS);
    assert.ok(!env.log.includes("ticket"), "no ticket after the first poll");
    await env.clock.advance(INDICATOR_POLL_MS);
    assert.ok(!env.log.includes("ticket"), "still no ticket while unconfirmed");
    await env.clock.advance(INDICATOR_POLL_MS);
    await flush();
    assert.ok(env.log.indexOf("ticket") > env.log.lastIndexOf("get"), "the ticket comes after the last poll");
    assert.equal(env.sockets.length, 1);
  });

  it("goes straight on when the indicator is already confirmed", async () => {
    const env = setup({ startedConfirmed: true });
    void env.viewer.start(42);
    await flush();
    assert.equal(env.sockets.length, 1);
    assert.deepEqual(env.log.slice(0, 2), ["start:42", "ticket"]);
  });

  it("gives up, stops the session and says why when the indicator never appears", async () => {
    const env = setup();
    env.setGetSession(async () => session({ indicatorConfirmed: false }));
    void env.viewer.start(42);
    await flush(); // let start() reach its first wait before time moves
    await env.clock.advance(INDICATOR_WAIT_MS + INDICATOR_POLL_MS * 2);
    const state = env.viewer.getState();
    assert.equal(state.phase, "error");
    assert.equal(state.errorCode, "INDICATOR_TIMEOUT");
    assert.ok(env.log.includes("stop"));
    assert.ok(!env.log.includes("ticket"));
    assert.equal(env.sockets.length, 0);
  });

  for (const [code, text] of [
    ["EMPLOYEE_APP_OFFLINE", "not connected"],
    ["EMPLOYEE_APP_OUTDATED", "updated"],
    ["MONITORING_POLICY_DISABLED", "switched off"],
    ["EMPLOYEE_NOT_TRACKING", "not tracking"],
    ["SESSION_IN_USE", "already running"],
  ] as const) {
    it(`shows a clear message for ${code}`, async () => {
      const env = setup();
      const viewer = new LiveViewer({
        api: {
          startSession: async () => {
            throw new LiveScreensRequestError(code, "provider text that must not be shown", 409);
          },
          getSession: async () => session(),
          issueTicket: async () => ticket(1),
          stopSession: async () => session(),
        },
        createSocket: (url) => new FakeSocket(url),
        createObjectUrl: () => "blob:x",
        revokeObjectUrl: () => undefined,
        timers: env.clock,
        now: () => env.clock.time,
      });
      await viewer.start(42);
      const state = viewer.getState();
      assert.equal(state.phase, "error");
      assert.equal(state.errorCode, code);
      assert.match(state.message ?? "", new RegExp(text, "i"));
      assert.doesNotMatch(state.message ?? "", /provider text/);
    });
  }
});

describe("the stream", () => {
  it("sends the ticket once, as the first message, and nothing before the socket opens", async () => {
    const env = setup({ startedConfirmed: true });
    void env.viewer.start(42);
    await flush();
    const socket = env.sockets[0];
    assert.deepEqual(socket.sent, []);
    socket.open();
    assert.equal(socket.sent.length, 1);
    assert.deepEqual(JSON.parse(socket.sent[0]), { type: "authenticate", ticket: "ticket-1" });
    assert.equal(socket.url, "wss://workzen.example.test/ws?n=1");
  });

  it("shows frames, and revokes each previous frame URL as soon as it is replaced", async () => {
    const env = setup({ startedConfirmed: true });
    const socket = await streaming(env);
    assert.equal(env.viewer.getState().phase, "streaming");
    const first = env.viewer.getState().frameUrl;
    assert.ok(first);
    socket.frame();
    socket.frame();
    const last = env.viewer.getState().frameUrl;
    assert.notEqual(first, last);
    assert.deepEqual(env.liveUrls(), [last]); // only the newest is alive
  });

  it("closes everything when WorkZen ends the stream", async () => {
    const env = setup({ startedConfirmed: true });
    const socket = await streaming(env);
    socket.json({ type: "live.ended", reason: "VIEWER_LINK_REVOKED" });
    await flush();
    assert.equal(env.viewer.getState().phase, "ended");
    assert.equal(env.viewer.getState().frameUrl, null);
    assert.equal(env.liveUrls().length, 0);
    assert.equal(env.clock.pending, 0, "no timer is left running");
  });

  it("uses a NEW ticket for a reconnect, and only while the session is still allowed", async () => {
    const env = setup({ startedConfirmed: true });
    const first = await streaming(env);
    first.drop();
    await flush();
    assert.equal(env.sockets.length, 2);
    env.sockets[1].open();
    assert.equal(JSON.parse(env.sockets[1].sent[0]).ticket, "ticket-2");
    assert.equal(env.log.filter((entry) => entry === "ticket").length, 2);
  });

  it("does not reconnect when the session has ended or lost its indicator", async () => {
    const env = setup({ startedConfirmed: true });
    const first = await streaming(env);
    env.setGetSession(async () => session({ status: "ENDED" }));
    first.drop();
    await flush();
    assert.equal(env.sockets.length, 1);
    assert.equal(env.viewer.getState().phase, "ended");
  });

  it("stops reconnecting after a limited number of attempts", async () => {
    const env = setup({ startedConfirmed: true });
    let socket = await streaming(env);
    for (let i = 0; i < MAX_RECONNECTS; i += 1) {
      socket.drop();
      await flush();
      socket = env.sockets[env.sockets.length - 1];
      socket.open();
    }
    socket.drop();
    await flush();
    assert.equal(env.viewer.getState().phase, "error");
    assert.equal(env.viewer.getState().errorCode, "CONNECTION_LOST");
    assert.equal(env.sockets.length, MAX_RECONNECTS + 1);
  });

  it("asks for a fresh ticket when WorkZen says the ticket expired, and shows an error for other live errors", async () => {
    const env = setup({ startedConfirmed: true });
    void env.viewer.start(42);
    await flush();
    env.sockets[0].open();
    env.sockets[0].json({ type: "live.error", code: "SCREEN_LIVE_TICKET_EXPIRED" });
    await flush();
    assert.equal(env.sockets.length, 2, "reconnected with a new ticket");
    env.sockets[1].open();
    env.sockets[1].json({ type: "live.error", code: "SCREEN_LIVE_ACCESS_REVOKED" });
    await flush();
    assert.equal(env.viewer.getState().phase, "error");
    assert.equal(env.viewer.getState().errorCode, "SCREEN_LIVE_ACCESS_REVOKED");
  });

  it("gives up on a socket that never answers the handshake", async () => {
    const env = setup({ startedConfirmed: true });
    void env.viewer.start(42);
    await flush();
    env.sockets[0].open();
    await env.clock.advance(HANDSHAKE_TIMEOUT_MS + 1);
    assert.ok(env.sockets[0].closed);
    assert.equal(env.sockets.length, 2, "tries again with a new ticket");
  });
});

describe("revocation while the stream is open", () => {
  it("polls the session every few seconds and closes at once when it is no longer ACTIVE", async () => {
    const env = setup({ startedConfirmed: true });
    const socket = await streaming(env);
    const before = env.log.filter((entry) => entry === "get").length;
    await env.clock.advance(MONITOR_INTERVAL_MS);
    assert.equal(env.log.filter((entry) => entry === "get").length, before + 1, "one check per interval");
    assert.equal(env.viewer.getState().phase, "streaming");

    env.setGetSession(async () => session({ status: "STOPPING" }));
    await env.clock.advance(MONITOR_INTERVAL_MS);
    assert.equal(env.viewer.getState().phase, "ended");
    assert.ok(socket.closed || env.sockets[0].onclose === null, "the socket was closed");
    assert.equal(env.liveUrls().length, 0, "the last frame is gone");
    assert.equal(env.clock.pending, 0);
    assert.ok(env.log.includes("stop"));
  });

  for (const [status, code] of [
    [409, "LINK_REQUIRED"],
    [409, "REVOCATION_PENDING"],
    [404, "SESSION_NOT_FOUND"],
    [403, "FEATURE_LOCKED"],
    [403, "WORKZEN_OWNER_REQUIRED"],
    [401, "UNAUTHENTICATED"],
  ] as const) {
    it(`closes at once when the backend answers ${status} ${code}`, async () => {
      const env = setup({ startedConfirmed: true });
      await streaming(env);
      env.setGetSession(async () => {
        throw new LiveScreensRequestError(code, "x", status);
      });
      await env.clock.advance(MONITOR_INTERVAL_MS);
      const state = env.viewer.getState();
      assert.equal(state.phase, "ended");
      assert.equal(state.frameUrl, null);
      assert.equal(env.liveUrls().length, 0);
    });
  }

  it("fails closed after repeated checks that cannot be answered, but not on a single hiccup", async () => {
    const env = setup({ startedConfirmed: true });
    await streaming(env);
    env.setGetSession(async () => {
      throw new LiveScreensRequestError("NETWORK", "x", 0);
    });
    await env.clock.advance(MONITOR_INTERVAL_MS);
    assert.equal(env.viewer.getState().phase, "streaming", "one failure is tolerated");
    env.setGetSession(async () => session({ indicatorConfirmed: true }));
    await env.clock.advance(MONITOR_INTERVAL_MS);
    env.setGetSession(async () => {
      throw new LiveScreensRequestError("WORKZEN_UNAVAILABLE", "x", 502);
    });
    for (let i = 0; i < FAILURE_LIMIT; i += 1) await env.clock.advance(MONITOR_INTERVAL_MS);
    const state = env.viewer.getState();
    assert.equal(state.phase, "error");
    assert.equal(state.errorCode, "CONNECTION_LOST");
    assert.equal(env.liveUrls().length, 0);
  });

  it("classifies which errors mean permission is gone", () => {
    assert.ok(isRevocation(new LiveScreensRequestError("LINK_REQUIRED", "x", 409)));
    assert.ok(isRevocation(new LiveScreensRequestError("ANYTHING", "x", 404)));
    assert.ok(!isRevocation(new LiveScreensRequestError("WORKZEN_UNAVAILABLE", "x", 502)));
    assert.ok(!isRevocation(new LiveScreensRequestError("NETWORK", "x", 0)));
    assert.ok(!isRevocation(new Error("boom")));
  });
});

describe("stopping and cleaning up", () => {
  it("Stop viewing stops the session, closes the socket and leaves nothing running", async () => {
    const env = setup({ startedConfirmed: true });
    const socket = await streaming(env);
    await env.viewer.stop();
    assert.ok(socket.closed);
    assert.ok(env.log.includes("stop"));
    assert.equal(env.viewer.getState().phase, "ended");
    assert.equal(env.liveUrls().length, 0);
    assert.equal(env.clock.pending, 0);
  });

  it("dispose (the component unmounts) closes the socket, clears timers and frame URLs, and stops the session", async () => {
    const env = setup({ startedConfirmed: true });
    const socket = await streaming(env);
    env.viewer.dispose();
    await flush();
    assert.ok(socket.closed);
    assert.equal(env.liveUrls().length, 0);
    assert.equal(env.clock.pending, 0);
    assert.ok(env.log.includes("stop"));
  });

  it("a session that was started just as the user stopped is stopped too", async () => {
    const env = setup({ startedConfirmed: true });
    const started = env.viewer.start(42);
    await env.viewer.stop();
    await started;
    await flush();
    assert.equal(env.sockets.length, 0);
    assert.ok(env.log.includes("stop"));
  });

  it("ignores a second start while one is running", async () => {
    const env = setup({ startedConfirmed: true });
    void env.viewer.start(42);
    void env.viewer.start(43);
    await flush();
    assert.equal(env.log.filter((entry) => entry.startsWith("start:")).length, 1);
  });
});

describe("messages", () => {
  it("has a fixed plain-language message for every backend code and a safe fallback", () => {
    for (const code of ["LINK_REQUIRED", "EMPLOYEE_APP_OUTDATED", "INDICATOR_NOT_CONFIRMED", "WORKZEN_UNAVAILABLE", "SCOPE_MISSING"]) {
      assert.notEqual(messageForLiveCode(code), messageForLiveCode("SOMETHING_UNKNOWN"));
    }
    assert.equal(messageForLiveCode(undefined), messageForLiveCode(null));
    assert.doesNotMatch(Object.values({ a: messageForLiveCode("WORKZEN_ERROR") }).join(" "), /ticket|token/i);
  });
});

describe("LINK_LAPSED (WorkZen is waiting for the next link renewal)", () => {
  const lapsed = () => new LiveScreensRequestError("LINK_LAPSED", "x", 409);

  function viewerWith(env: ReturnType<typeof setup>, api: ViewerApi, sockets: FakeSocket[]) {
    return new LiveViewer({
      api,
      createSocket: (url) => {
        const socket = new FakeSocket(url);
        sockets.push(socket);
        return socket;
      },
      createObjectUrl: () => "blob:x",
      revokeObjectUrl: () => undefined,
      timers: env.clock,
      now: () => env.clock.time,
    });
  }

  it("has a friendly message and counts as retryable, never as permission", () => {
    assert.match(messageForLiveCode("LINK_LAPSED"), /Reconnecting to WorkZen.*few seconds/i);
    assert.ok(isRetryable("LINK_LAPSED"));
    assert.ok(isRetryable("WORKZEN_UNAVAILABLE"));
    assert.ok(isRetryable("CONNECTION_LOST"));
    assert.ok(!isRetryable("LINK_REQUIRED"));
    assert.ok(!isRetryable(null));
    assert.ok(!isRevocation(lapsed()), "a lapsed link is temporary, not a revocation");
  });

  it("shows the friendly message when starting fails, and a manual retry then works", async () => {
    const env = setup({ startedConfirmed: true });
    let fail = true;
    const sockets: FakeSocket[] = [];
    const viewer = viewerWith(
      env,
      {
        startSession: async () => {
          if (fail) throw lapsed();
          return session({ indicatorConfirmed: true });
        },
        getSession: async () => session({ indicatorConfirmed: true }),
        issueTicket: async () => ticket(1),
        stopSession: async () => session({ status: "ENDED" }),
      },
      sockets,
    );
    await viewer.start(42);
    assert.equal(viewer.getState().phase, "error");
    assert.equal(viewer.getState().errorCode, "LINK_LAPSED");
    assert.match(viewer.getState().message ?? "", /Reconnecting to WorkZen/);
    assert.equal(sockets.length, 0);

    fail = false;
    void viewer.start(42); // the manual "Try again"
    await flush();
    assert.equal(sockets.length, 1);
    assert.notEqual(viewer.getState().phase, "error");
  });

  it("shows the message when the ticket request is lapsed, and a retry then gets a ticket", async () => {
    const env = setup({ startedConfirmed: true });
    let lapse = true;
    let tickets = 0;
    const sockets: FakeSocket[] = [];
    const viewer = viewerWith(
      env,
      {
        startSession: async () => session({ indicatorConfirmed: true }),
        getSession: async () => session({ indicatorConfirmed: true }),
        issueTicket: async () => {
          if (lapse) throw lapsed();
          tickets += 1;
          return ticket(tickets);
        },
        stopSession: async () => session({ status: "ENDED" }),
      },
      sockets,
    );
    await viewer.start(42);
    assert.equal(viewer.getState().errorCode, "LINK_LAPSED");
    assert.equal(sockets.length, 0, "no socket without a ticket");
    assert.equal(env.clock.pending, 0, "the failed attempt left nothing running");

    lapse = false;
    void viewer.start(42);
    await flush();
    assert.equal(sockets.length, 1);
    sockets[0].open();
    assert.equal(JSON.parse(sockets[0].sent[0]).ticket, "ticket-1");
  });

  it("does not keep an open stream alive on it: one is tolerated, three in a row close it", async () => {
    const env = setup({ startedConfirmed: true });
    await streaming(env);
    env.setGetSession(async () => {
      throw lapsed();
    });
    await env.clock.advance(MONITOR_INTERVAL_MS);
    assert.equal(env.viewer.getState().phase, "streaming", "one lapsed check is a failed check, not yet a close");
    env.setGetSession(async () => session({ indicatorConfirmed: true }));
    await env.clock.advance(MONITOR_INTERVAL_MS);
    env.setGetSession(async () => {
      throw lapsed();
    });
    for (let i = 0; i < FAILURE_LIMIT; i += 1) await env.clock.advance(MONITOR_INTERVAL_MS);
    const state = env.viewer.getState();
    assert.equal(state.phase, "error");
    assert.equal(state.errorCode, "CONNECTION_LOST");
    assert.equal(state.frameUrl, null);
    assert.equal(env.liveUrls().length, 0);
    assert.equal(env.clock.pending, 0);
    assert.ok(env.log.includes("stop"));
  });
});
