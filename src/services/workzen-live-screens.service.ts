import type { ApiResponse } from "@/lib/api";
import { authFetch } from "@/lib/utils";
import {
  type LiveEmployee,
  type LiveLink,
  type LiveLinkRequest,
  LiveScreensRequestError,
  type LiveScreensStatus,
  type LiveSession,
  type LiveTicket,
} from "@/types/workzen-live-screens";

// UNTESTED against a running backend. Every call is Owner-only on the server. Nothing here sends an identity,
// and nothing here logs a body, a ticket or an approval URL.

const BASE = "/organization/workzen/live-screens";

async function request<T>(
  path: string,
  method: "GET" | "POST" | "DELETE" = "GET",
  body?: unknown,
): Promise<T> {
  let response: Response;
  try {
    response = await authFetch(`${BASE}${path}`, {
      method,
      cache: "no-store",
      ...(body === undefined
        ? {}
        : {
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          }),
    });
  } catch {
    throw new LiveScreensRequestError(
      "NETWORK",
      "Could not reach Flowtrium. Check your connection and try again.",
    );
  }
  let result: (ApiResponse<T> & { code?: string }) | null = null;
  try {
    result = (await response.json()) as ApiResponse<T> & { code?: string };
  } catch {
    result = null;
  }
  if (!response.ok || !result?.success) {
    throw new LiveScreensRequestError(
      result?.code ?? "WORKZEN_ERROR",
      result?.message || "Live screens could not complete the request.",
      response.status,
    );
  }
  return result.data as T;
}

export const getLiveStatus = () => request<LiveScreensStatus>("/status");

/** Starts WorkZen's authorisation to add live-screen permission. Returns the URL to send the browser to. */
export const startLiveAuthorization = () =>
  request<{ authorizationUrl: string }>("/authorize", "POST", {});

export const getLiveLink = () => request<{ link: LiveLink }>("/link");

export const requestLiveLink = () =>
  request<LiveLinkRequest>("/link", "POST", {});

export const completeLiveLink = () =>
  request<{ link: LiveLink }>("/link/complete", "POST", {});

export const revokeLiveLink = () => request<{ link: LiveLink }>("/link", "DELETE");

export const getLiveEmployees = () =>
  request<{ items: LiveEmployee[] }>("/employees").then((r) => r.items);

export const startLiveSession = (employeeId: number) =>
  request<{ session: LiveSession }>("/sessions", "POST", { employeeId }).then(
    (r) => r.session,
  );

export const getLiveSession = (id: string) =>
  request<{ session: LiveSession }>(
    `/sessions/${encodeURIComponent(id)}`,
  ).then((r) => r.session);

export const issueLiveTicket = (id: string) =>
  request<LiveTicket>(`/sessions/${encodeURIComponent(id)}/ticket`, "POST", {});

export const stopLiveSession = (id: string) =>
  request<{ session: LiveSession }>(
    `/sessions/${encodeURIComponent(id)}/stop`,
    "POST",
    {},
  ).then((r) => r.session);
