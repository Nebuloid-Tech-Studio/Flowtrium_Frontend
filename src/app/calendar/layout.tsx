import AppShell from "@/components/layout/AppShell";
import CalendarProviders from "./CalendarProviders";

export default function CalendarLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CalendarProviders>
      <AppShell activePage="Calendar">{children}</AppShell>
    </CalendarProviders>
  );
}
