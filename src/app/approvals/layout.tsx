import Sidebar from "@/components/dashboard/Sidebar";
import ApprovalsProviders from "./ApprovalsProviders";

export default function ApprovalsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-[#F6F7FB]">
      <Sidebar activePage="Approvals" />
      <main className="flex-1 overflow-auto">
        <div className="mx-auto w-full max-w-[1750px] p-5">
          <ApprovalsProviders>{children}</ApprovalsProviders>
        </div>
      </main>
    </div>
  );
}
