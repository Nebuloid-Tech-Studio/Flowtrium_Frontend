"use client";

import { useQuery } from "@tanstack/react-query";
import {
  getAttendanceHistory,
  getAttendanceSummary,
  getCurrentAttendance,
} from "@/services/attendance.service";
import type { AttendanceFilters } from "@/types/attendance";

export function useAttendance(
  team: boolean,
  filters: AttendanceFilters,
  enabled: boolean,
) {
  const filterEnabled = enabled && !!filters.from && !!filters.to;
  const current = useQuery({
    queryKey: ["attendance", "current"],
    queryFn: getCurrentAttendance,
    enabled,
    staleTime: 0,
    refetchInterval: 30000,
  });
  const history = useQuery({
    queryKey: ["attendance", "history", team, filters],
    queryFn: () => getAttendanceHistory(team, filters),
    enabled: filterEnabled,
    staleTime: 0,
    refetchInterval: 30000,
  });
  const summary = useQuery({
    queryKey: ["attendance", "summary", team, filters.from, filters.to],
    queryFn: () => getAttendanceSummary(team, filters),
    enabled: filterEnabled,
    staleTime: 0,
    refetchInterval: 30000,
  });
  return { current, history, summary };
}
