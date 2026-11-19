import DashboardProviders from "@/app/dashboard/DashboardProviders";
import AppShell from "@/components/layout/AppShell";

export default function TeamAttendanceReportsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardProviders>
      <AppShell activePage="Team Attendance Reports">{children}</AppShell>
    </DashboardProviders>
  );
}
