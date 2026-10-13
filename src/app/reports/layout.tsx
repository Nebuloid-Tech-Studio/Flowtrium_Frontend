import DashboardProviders from "@/app/dashboard/DashboardProviders";
import AppShell from "@/components/layout/AppShell";

export default function ReportsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardProviders>
      <AppShell activePage="Reports">{children}</AppShell>
    </DashboardProviders>
  );
}
