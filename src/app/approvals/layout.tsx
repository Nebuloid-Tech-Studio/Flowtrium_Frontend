import AppShell from "@/components/layout/AppShell";
import ApprovalsProviders from "./ApprovalsProviders";

export default function ApprovalsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ApprovalsProviders>
      <AppShell activePage="Approvals">{children}</AppShell>
    </ApprovalsProviders>
  );
}
