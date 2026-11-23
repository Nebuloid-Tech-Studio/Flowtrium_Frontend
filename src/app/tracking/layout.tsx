import DashboardProviders from "@/app/dashboard/DashboardProviders";
import AppShell from "@/components/layout/AppShell";
import TrackingGate from "@/components/tracking/TrackingGate";

export default function TrackingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardProviders>
      <AppShell activePage="Tracking">
        <TrackingGate>{children}</TrackingGate>
      </AppShell>
    </DashboardProviders>
  );
}
