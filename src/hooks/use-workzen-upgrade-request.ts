"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authFetch } from "@/lib/utils";
import type { WorkzenRequestStatus, WorkzenRequestView } from "@/types/workzen-upgrade-request";

// UNTESTED and INACTIVE (Step 7). The endpoint is not mounted, and no caller passes enabled = true yet.

const KEY = ["workzen-upgrade-request"];
const PATH = "/organization/upgrade-requests/WORKZEN";
const STATUSES: readonly WorkzenRequestStatus[] = ["NONE", "PENDING", "APPROVED", "REJECTED"];

async function readMessage(res: Response, fallback: string): Promise<string> {
  try {
    const body = await res.json();
    return body.message || fallback;
  } catch {
    return fallback;
  }
}

/** Accepts only the documented shape. An unexpected body is an error, not a guessed state. */
export function parseWorkzenRequestView(data: unknown): WorkzenRequestView {
  const view = data as Partial<WorkzenRequestView> | null | undefined;
  if (!view || !STATUSES.includes(view.requestStatus as WorkzenRequestStatus) || typeof view.enabled !== "boolean") {
    throw new Error("The request status could not be read. Try again.");
  }
  return {
    feature: "WORKZEN",
    requestStatus: view.requestStatus as WorkzenRequestStatus,
    requestedAt: view.requestedAt ?? null,
    reviewedAt: view.reviewedAt ?? null,
    reviewNote: view.reviewNote ?? null,
    enabled: view.enabled,
  };
}

/**
 * The organization's WorkZen request state, and a submit action.
 *
 * - enabled = false: no request is made.
 * - submit resolves only after the server confirms. The cache is written from the server's response,
 *   never from a guess, so PENDING is never shown before a real response.
 */
export function useWorkzenUpgradeRequest(enabled: boolean) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: KEY,
    enabled,
    staleTime: 30_000,
    retry: false,
    queryFn: async (): Promise<WorkzenRequestView> => {
      const res = await authFetch(PATH);
      if (!res.ok) throw new Error(await readMessage(res, "Could not load your request status."));
      const body = await res.json();
      return parseWorkzenRequestView(body.data);
    },
  });

  const submit = useMutation({
    mutationFn: async (message: string): Promise<WorkzenRequestView> => {
      const trimmed = message.trim();
      const res = await authFetch(PATH, {
        method: "POST",
        body: JSON.stringify(trimmed ? { message: trimmed } : {}),
      });
      if (!res.ok) throw new Error(await readMessage(res, "The request was not submitted. Nothing was changed."));
      const body = await res.json();
      return parseWorkzenRequestView(body.data);
    },
    onSuccess: (view) => {
      queryClient.setQueryData(KEY, view);
    },
  });

  return { query, submit };
}
