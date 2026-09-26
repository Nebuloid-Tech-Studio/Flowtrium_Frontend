import AppShell from "@/components/layout/AppShell";
import SettingsProviders from "./SettingsProviders";

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SettingsProviders>
      <AppShell activePage="Settings">{children}</AppShell>
    </SettingsProviders>
  );
}
