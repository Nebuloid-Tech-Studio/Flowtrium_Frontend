import AppShell from "@/components/layout/AppShell";
import UserManagementProviders from "./UserManagementProviders";

export default function UserManagementLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <UserManagementProviders>
      <AppShell activePage="User Management">{children}</AppShell>
    </UserManagementProviders>
  );
}
