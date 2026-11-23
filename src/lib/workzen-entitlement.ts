// UNTESTED. Step 6: pure licensing rules and switches for the tenant sidebar, the WorkZen pages and the upgrade dialog.
// See hooks/use-workzen-license.ts, which is the one place that turns an entitlement into a screen decision.

/**
 * Frontend licence enforcement switch. OFF by default: it turns on only when NEXT_PUBLIC_WORKZEN_LICENSE_ENFORCEMENT
 * is exactly "true" at build time. While it is off, the menu, the WorkZen pages and Settings → Integrations behave
 * exactly as they did before licensing, and no entitlement request is made.
 *
 * DO NOT turn it on until the backend serves GET /organization/entitlements/WORKZEN. Without that endpoint every
 * organization reads as "unavailable", and unavailable hides the WorkZen screens for everyone, licensed or not.
 */
export const WORKZEN_LICENSE_ENFORCEMENT_ENABLED = process.env.NEXT_PUBLIC_WORKZEN_LICENSE_ENFORCEMENT === "true";

/**
 * Upgrade-request switch. OFF by default: it turns on only when NEXT_PUBLIC_WORKZEN_UPGRADE_REQUESTS_ENABLED is
 * exactly "true" at build time. While it is off, the Upgrade Plan dialog explains that requests are temporarily
 * unavailable, disables the Request Upgrade button, and sends nothing. Turn it on only after the upgrade-request
 * table, model and routes are active on the server.
 */
export const WORKZEN_UPGRADE_REQUESTS_ENABLED = process.env.NEXT_PUBLIC_WORKZEN_UPGRADE_REQUESTS_ENABLED === "true";

/**
 * What the tenant app knows about the organization's WorkZen entitlement.
 * - UNKNOWN: not requested yet, or the lookup is not enabled. Renders exactly as today.
 * - UNAVAILABLE: the lookup failed, or the licensing system is not active. Also renders as today. An outage
 *   is never treated as a revoked license.
 * - ENABLED / DISABLED: only these two states come from the backend's stored entitlement.
 * Never derived from WorkZen OAuth connection status.
 */
export type WorkzenEntitlement =
  | { state: "UNKNOWN" }
  | { state: "UNAVAILABLE" }
  | { state: "ENABLED" }
  | { state: "DISABLED" };

/**
 * The authenticated tenant endpoint for this organization's WorkZen entitlement. It does not exist yet:
 * the backend Step that adds it is not approved. Until it exists, every caller gets UNAVAILABLE.
 */
export const ORGANIZATION_WORKZEN_ENTITLEMENT_PATH = "/organization/entitlements/WORKZEN";

/**
 * Reads the response body of ORGANIZATION_WORKZEN_ENTITLEMENT_PATH. Only the exact strings ENABLED and
 * DISABLED count. Anything else, including a missing or malformed body, is UNAVAILABLE.
 */
export function parseWorkzenEntitlement(data: unknown): WorkzenEntitlement {
  const status = (data as { status?: unknown } | null | undefined)?.status;
  if (status === "ENABLED") return { state: "ENABLED" };
  if (status === "DISABLED") return { state: "DISABLED" };
  return { state: "UNAVAILABLE" };
}

export interface WorkTimeVisibility {
  /** Whether the whole Work & Time section is shown. Role filtering inside it still applies. */
  showWorkTime: boolean;
  /** Whether the red Request a Feature button is shown above Dashboard. */
  showRequestFeature: boolean;
}

/**
 * The only place the rule lives. DISABLED hides the whole section and shows the CTA. Every other state keeps
 * today's sidebar: the section stays, and no CTA appears.
 */
export function workTimeVisibility(entitlement: WorkzenEntitlement): WorkTimeVisibility {
  if (entitlement.state === "DISABLED") {
    return { showWorkTime: false, showRequestFeature: true };
  }
  return { showWorkTime: true, showRequestFeature: false };
}

/**
 * True only for a stored DISABLED entitlement. UNKNOWN and UNAVAILABLE are deliberately not locked: a failed
 * lookup must never make a working integration look revoked.
 */
export function isWorkzenLocked(entitlement: WorkzenEntitlement): boolean {
  return entitlement.state === "DISABLED";
}

/** Requests are an Owner action. Other members see the request dialog, but cannot submit it. */
export function canRequestWorkzenAccess(role: string | undefined): boolean {
  return role === "OWNER";
}

/**
 * Reserved for when requests can be submitted. Nothing produces "PENDING" yet: the request backend does not
 * exist, so the CTA never shows Request Pending and no pending data is invented.
 */
export type WorkzenRequestStatus = "NONE" | "PENDING";
