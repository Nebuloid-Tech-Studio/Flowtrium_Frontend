import Sidebar from "@/components/dashboard/Sidebar";
import UserManagementProviders from "./UserManagementProviders";

export default function UserManagementLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <UserManagementProviders>
      <div className="flex h-screen overflow-hidden bg-[#F6F7FB]">
        <Sidebar activePage="User Management" />
        <main className="flex-1 overflow-auto">
          <div className="mx-auto w-full max-w-[1750px] p-5">{children}</div>
        </main>
      </div>
    </UserManagementProviders>
  );
}
