"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

/**
 * Shared React Query client for the YOUR TIME section (My Attendance, My Leaves, Holiday Calendar,
 * Corrections), matching the same per-section defaults every other top-level route uses (e.g.
 * DashboardProviders, AttendanceProviders).
 */
export default function YourTimeProviders({
  children,
}: {
  children: React.ReactNode;
}) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          // Short, so returning to a page or tab shows current data without a refresh.
          queries: { staleTime: 15_000, retry: 1, refetchOnWindowFocus: true },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
