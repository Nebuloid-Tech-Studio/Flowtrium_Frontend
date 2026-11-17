import AppShell from "@/components/layout/AppShell";
import AttendanceProviders from "./AttendanceProviders";

export default function AttendanceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AttendanceProviders>
      <AppShell activePage="Attendance">{children}</AppShell>
    </AttendanceProviders>
  );
}
