import DashboardProviders from "@/app/dashboard/DashboardProviders";
import WorkTimeGate from "@/components/licensing/WorkTimeGate";
import AppShell from "@/components/layout/AppShell";

export default function TeamAttendanceReportsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardProviders>
      <AppShell activePage="Team Attendance Reports"><WorkTimeGate>{children}</WorkTimeGate></AppShell>
    </DashboardProviders>
  );
}
