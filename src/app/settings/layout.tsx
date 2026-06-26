import Sidebar from "@/components/dashboard/Sidebar";
import SettingsProviders from "./SettingsProviders";

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-[#F6F7FB]">
      <Sidebar activePage="Settings" />
      <main className="flex-1 overflow-auto">
        <div className="mx-auto w-full max-w-[1750px] p-5">
          <SettingsProviders>{children}</SettingsProviders>
        </div>
      </main>
    </div>
  );
}
