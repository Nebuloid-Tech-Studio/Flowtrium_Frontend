import WorkTimeGate from "@/components/licensing/WorkTimeGate";
import AppShell from "@/components/layout/AppShell";
import YourTimeProviders from "@/components/layout/YourTimeProviders";

export default function HolidayCalendarLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <YourTimeProviders>
      <AppShell activePage="Holiday Calendar"><WorkTimeGate>{children}</WorkTimeGate></AppShell>
    </YourTimeProviders>
  );
}
