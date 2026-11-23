import WorkTimeGate from "@/components/licensing/WorkTimeGate";
import AppShell from "@/components/layout/AppShell";
import YourTimeProviders from "@/components/layout/YourTimeProviders";

export default function MyAttendanceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <YourTimeProviders>
      <AppShell activePage="My Attendance"><WorkTimeGate>{children}</WorkTimeGate></AppShell>
    </YourTimeProviders>
  );
}
