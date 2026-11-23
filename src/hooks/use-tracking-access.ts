"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";
import { authFetch, decodeAccessToken } from "@/lib/utils";

// UNTESTED. Whether the signed-in user may open the Owner Tracking screen. The answer is calculated by the server
// (GET /organization/tracking-access); this hook never works it out from the role, the licence or any switch.
//
//   loading      the role or the answer is not known yet. Tracking is NOT shown.
//   unavailable  the server could not answer (endpoint missing, error, malformed body). Tracking is NOT shown.
//   denied       the server said no, or the user is not an Owner. No request is made for non-Owners.
//   allowed      the server said yes.

export type TrackingAccessStatus = "loading" | "unavailable" | "denied" | "allowed";

const QUERY_KEY = ["tracking-access"];
const PATH = "/organization/tracking-access";

export function useTrackingAccess(): { status: TrackingAccessStatus; retry: () => void } {
  const queryClient = useQueryClient();
  const [role, setRole] = useState<string | undefined>();
  const [roleRead, setRoleRead] = useState(false);

  // Read after mount: the token is in localStorage, which the server render can't see.
  useEffect(() => {
    setRole(decodeAccessToken()?.role);
    setRoleRead(true);
  }, []);

  const isOwner = role === "OWNER";

  const query = useQuery({
    queryKey: QUERY_KEY,
    enabled: isOwner,
    staleTime: 60_000,
    retry: false,
    queryFn: async (): Promise<boolean> => {
      const res = await authFetch(PATH);
      if (!res.ok) throw new Error("Tracking access could not be checked.");
      const body = await res.json().catch(() => null);
      if (typeof body?.data?.effective !== "boolean") throw new Error("Tracking access could not be read.");
      return body.data.effective;
    },
  });

  const retry = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: QUERY_KEY });
  }, [queryClient]);

  let status: TrackingAccessStatus;
  if (!roleRead) status = "loading";
  else if (!isOwner) status = "denied";
  else if (query.isError) status = "unavailable";
  else if (query.data === undefined) status = "loading";
  else status = query.data ? "allowed" : "denied";

  return { status, retry };
}
