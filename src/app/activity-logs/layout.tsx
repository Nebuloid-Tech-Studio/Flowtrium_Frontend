import DashboardProviders from "@/app/dashboard/DashboardProviders";
import AppShell from "@/components/layout/AppShell";

export default function ActivityLogsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardProviders>
      <AppShell activePage="Activity Logs">{children}</AppShell>
    </DashboardProviders>
  );
}
