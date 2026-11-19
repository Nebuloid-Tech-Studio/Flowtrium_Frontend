"use client";

import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import OrgAttendanceTab from "@/components/attendance/workzen/OrgAttendanceTab";
import WorkzenSyncBar from "@/components/attendance/workzen/WorkzenSyncBar";
import PageHeader from "@/components/navigation/PageHeader";
import { useCurrentUser } from "@/hooks/use-current-user";

const isWorkzenQuery = (queryKey: readonly unknown[]) =>
  String(queryKey[0] ?? "").startsWith("workzen-");

/**
 * Organization-wide attendance, Owner only. Manager and Employee have their personal attendance
 * at /my-attendance (sidebar: YOUR TIME); a direct visit here redirects them there, same as the
 * backend's org-wide WorkZen routes already reject anyone but the Owner.
 */
export default function AttendancePage() {
  const router = useRouter();
  const { roleLabel, isLoading } = useCurrentUser();
  const isOwner = roleLabel.toUpperCase() === "OWNER";

  useEffect(() => {
    if (!isLoading && roleLabel && !isOwner) {
      router.replace("/my-attendance");
    }
  }, [isLoading, roleLabel, isOwner, router]);

  const queryClient = useQueryClient();
  const fetching =
    useIsFetching({ predicate: (query) => isWorkzenQuery(query.queryKey) }) > 0;

  const refresh = () => {
    void queryClient.invalidateQueries({
      predicate: (query) => isWorkzenQuery(query.queryKey),
    });
  };

  if (isLoading || !isOwner) {
    return (
      <div className="space-y-4">
        <PageHeader title="Attendance" />
        <div className="h-24 animate-pulse rounded-xl bg-gray-100" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Organization Attendance"
        subtitle="Check-ins, check-outs and hours recorded in WorkZen, for your organization."
      />

      <WorkzenSyncBar onRefresh={refresh} refreshing={fetching} />

      <OrgAttendanceTab />
    </div>
  );
}
