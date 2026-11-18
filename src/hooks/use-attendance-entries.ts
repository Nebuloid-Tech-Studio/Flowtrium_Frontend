"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  decideEntryRequest,
  getMyEntryRequests,
  getPendingEntryRequests,
  submitEntryRequest,
} from "@/services/attendance-entry.service";

const KEYS = {
  mine: ["attendance", "entries", "mine"] as const,
  pending: ["attendance", "entries", "pending"] as const,
};

export function useAttendanceEntries(canDecide: boolean) {
  const queryClient = useQueryClient();
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: KEYS.mine });
    void queryClient.invalidateQueries({ queryKey: KEYS.pending });
    void queryClient.invalidateQueries({ queryKey: ["attendance", "history"] });
    void queryClient.invalidateQueries({ queryKey: ["attendance", "summary"] });
  };

  const mine = useQuery({
    queryKey: KEYS.mine,
    queryFn: getMyEntryRequests,
    staleTime: 0,
  });
  const pending = useQuery({
    queryKey: KEYS.pending,
    queryFn: getPendingEntryRequests,
    enabled: canDecide,
    staleTime: 0,
    refetchInterval: 30000,
  });
  const submit = useMutation({
    mutationFn: submitEntryRequest,
    onSuccess: refresh,
  });
  const decide = useMutation({
    mutationFn: (input: { id: string; decision: "APPROVE" | "REJECT"; note?: string }) =>
      decideEntryRequest(input.id, input.decision, input.note),
    onSuccess: refresh,
  });
  return { mine, pending, submit, decide };
}
