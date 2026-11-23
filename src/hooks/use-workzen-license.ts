"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";
import { useOrganizationEntitlements } from "@/hooks/use-organization-entitlements";
import { decodeAccessToken } from "@/lib/utils";
import { WORKZEN_LICENSE_ENFORCEMENT_ENABLED } from "@/lib/workzen-entitlement";

// UNTESTED. The single place that turns the organization's WorkZen entitlement into a screen decision.
//
//   off          The frontend switch is off, or the caller has no organization (a Super Admin). Nothing is gated and
//                no request is made. This is how the application behaves today.
//   loading      The role or the entitlement is not known yet. WorkZen screens are NOT shown.
//   unavailable  The entitlement could not be read (endpoint missing, server error, bad body). WorkZen screens are
//                NOT shown. This is deliberately different from `disabled`: it is "we could not verify", not "not
//                included", and the screen says so.
//   disabled     The server confirmed the organization has no ENABLED WORKZEN entitlement.
//   enabled      The server confirmed WORKZEN is ENABLED.
//
// The browser is not the security boundary. The server enforces access on the WorkZen API routes; this only
// decides what to draw.

export type WorkzenLicenseStatus = "off" | "loading" | "unavailable" | "disabled" | "enabled";

const TENANT_ROLES = ["OWNER", "MANAGER", "EMPLOYEE"];
const ENTITLEMENT_QUERY_KEY = ["organization-entitlements", "WORKZEN"];

export function useWorkzenLicense(): {
  status: WorkzenLicenseStatus;
  /** True when WorkZen screens may be drawn: the switch is off, or the entitlement is confirmed ENABLED. */
  allowed: boolean;
  /** The organization role from the signed-in token, once it has been read. */
  role: string | undefined;
  /** Asks the server again. Used by the "Try again" button on the unavailable screen. */
  retry: () => void;
} {
  const queryClient = useQueryClient();
  const [role, setRole] = useState<string | undefined>();
  const [roleRead, setRoleRead] = useState(false);

  // Read after mount: the token is in localStorage, which the server render can't see.
  useEffect(() => {
    setRole(decodeAccessToken()?.role);
    setRoleRead(true);
  }, []);

  const isTenantRole = role !== undefined && TENANT_ROLES.includes(role);
  const { entitlement, isLoading } = useOrganizationEntitlements(WORKZEN_LICENSE_ENFORCEMENT_ENABLED && isTenantRole);

  const retry = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: ENTITLEMENT_QUERY_KEY });
  }, [queryClient]);

  let status: WorkzenLicenseStatus;
  if (!WORKZEN_LICENSE_ENFORCEMENT_ENABLED) status = "off";
  else if (!roleRead) status = "loading";
  else if (!isTenantRole) status = "off";
  else if (isLoading || entitlement.state === "UNKNOWN") status = "loading";
  else if (entitlement.state === "UNAVAILABLE") status = "unavailable";
  else if (entitlement.state === "DISABLED") status = "disabled";
  else status = "enabled";

  return { status, allowed: status === "off" || status === "enabled", role, retry };
}
