"use client";

import { useCurrentUser } from "@/hooks/use-current-user";
import PageHeader from "@/components/navigation/PageHeader";
import AttendanceReportPanel from "@/components/attendance/workzen/AttendanceReportPanel";

export default function TeamAttendanceReportsPage() {
  const { roleLabel } = useCurrentUser();
  const isOwner = roleLabel.toUpperCase() === "OWNER";

  if (!isOwner) {
    return (
      <div className="space-y-5">
        <PageHeader title="Team Attendance Reports" />
        <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] font-medium text-[#DC2626]">
          Only Owners can access team attendance reports.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Team Attendance Reports"
        subtitle="Organization-wide attendance data from WorkZen. Only employees linked in WorkZen are included."
      />
      <AttendanceReportPanel />
    </div>
  );
}
