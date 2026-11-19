import AppShell from "@/components/layout/AppShell";
import YourTimeProviders from "@/components/layout/YourTimeProviders";

export default function MyLeavesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <YourTimeProviders>
      <AppShell activePage="My Leaves">{children}</AppShell>
    </YourTimeProviders>
  );
}
