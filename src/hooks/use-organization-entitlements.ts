"use client";

import { useQuery } from "@tanstack/react-query";
import { authFetch } from "@/lib/utils";
import {
  ORGANIZATION_WORKZEN_ENTITLEMENT_PATH,
  parseWorkzenEntitlement,
  type WorkzenEntitlement,
} from "@/lib/workzen-entitlement";

// UNTESTED and INACTIVE. Nothing calls this hook yet, so it makes no request in the current application.
// Activation (a later, approved step) passes `enabled = true` from the sidebar, after the backend endpoint exists.

const UNKNOWN: WorkzenEntitlement = { state: "UNKNOWN" };
const UNAVAILABLE: WorkzenEntitlement = { state: "UNAVAILABLE" };

/**
 * The organization's WorkZen entitlement from the authenticated tenant endpoint.
 *
 * - enabled = false: no request is made, and the result is UNKNOWN.
 * - Any failure (network error, 404 before activation, 503, a malformed body) is UNAVAILABLE. It is never
 *   treated as DISABLED, so a licensing outage cannot hide Work & Time.
 * - The organization comes from the server's session. The hook takes no organization id.
 * - Nothing is read from localStorage, and nothing is inferred from WorkZen connection status.
 */
export function useOrganizationEntitlements(enabled: boolean) {
  const query = useQuery({
    queryKey: ["organization-entitlements", "WORKZEN"],
    enabled,
    staleTime: 60_000,
    retry: false,
    queryFn: async (): Promise<WorkzenEntitlement> => {
      const res = await authFetch(ORGANIZATION_WORKZEN_ENTITLEMENT_PATH);
      if (!res.ok) return UNAVAILABLE;
      const body = await res.json().catch(() => null);
      return parseWorkzenEntitlement(body?.data);
    },
  });

  let entitlement: WorkzenEntitlement = UNKNOWN;
  if (enabled) {
    if (query.isError) entitlement = UNAVAILABLE;
    else if (query.data) entitlement = query.data;
  }

  return {
    entitlement,
    isLoading: enabled && query.isLoading,
    isError: enabled && query.isError,
  };
}
