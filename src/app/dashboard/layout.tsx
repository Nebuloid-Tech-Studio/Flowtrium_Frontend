import Sidebar from "@/components/dashboard/Sidebar";
import DashboardProviders from "./DashboardProviders";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardProviders>
      <div className="flex h-screen overflow-hidden bg-[#F6F7FB]">
        <Sidebar />
        <main className="flex-1 overflow-auto">
          <div className="mx-auto w-full max-w-[1750px] p-5">{children}</div>
        </main>
      </div>
    </DashboardProviders>
  );
}
