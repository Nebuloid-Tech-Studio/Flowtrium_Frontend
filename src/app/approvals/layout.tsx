import Sidebar from "@/components/dashboard/Sidebar";
import ApprovalsProviders from "./ApprovalsProviders";

export default function ApprovalsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ApprovalsProviders>
      <div className="flex h-screen overflow-hidden bg-[#F6F7FB]">
        <Sidebar activePage="Approvals" />
        <main className="flex-1 overflow-auto">
          <div className="mx-auto w-full max-w-[1750px] p-5">{children}</div>
        </main>
      </div>
    </ApprovalsProviders>
  );
}
