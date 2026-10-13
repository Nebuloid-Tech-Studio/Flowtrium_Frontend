import DashboardProviders from "@/app/dashboard/DashboardProviders";
import AppShell from "@/components/layout/AppShell";

export default function NotificationsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardProviders>
      <AppShell activePage="Notifications">{children}</AppShell>
    </DashboardProviders>
  );
}
