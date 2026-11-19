import AppShell from "@/components/layout/AppShell";
import YourTimeProviders from "@/components/layout/YourTimeProviders";

export default function CorrectionsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <YourTimeProviders>
      <AppShell activePage="Corrections">{children}</AppShell>
    </YourTimeProviders>
  );
}
