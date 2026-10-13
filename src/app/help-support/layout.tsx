import DashboardProviders from "@/app/dashboard/DashboardProviders";
import AppShell from "@/components/layout/AppShell";

export default function HelpSupportLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardProviders>
      <AppShell activePage="Help & Support">{children}</AppShell>
    </DashboardProviders>
  );
}
