"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  connectWorkzen,
  disconnectWorkzen,
  getWorkzenStatus,
  suggestWorkzenEmployees,
} from "@/services/workzen.service";

const WORKZEN_KEY = ["workzen-status"];

export function useWorkzenStatus(enabled: boolean) {
  return useQuery({
    queryKey: WORKZEN_KEY,
    queryFn: getWorkzenStatus,
    enabled,
    staleTime: 30_000,
    retry: 1,
  });
}

export function useConnectWorkzen() {
  return useMutation({ mutationFn: connectWorkzen });
}

/**
 * Owner only. Submitting suggestions does not change the connection status, so the status query
 * isn't invalidated; the card shows the returned counts directly.
 */
export function useSuggestWorkzenEmployees() {
  return useMutation({ mutationFn: suggestWorkzenEmployees });
}

export function useDisconnectWorkzen() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: disconnectWorkzen,
    // A failed disconnect can change the state too (revocation pending), so always reload it.
    onSettled: () => {
      qc.invalidateQueries({ queryKey: WORKZEN_KEY });
    },
  });
}
