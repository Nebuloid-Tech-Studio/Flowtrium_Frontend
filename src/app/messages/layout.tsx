import Sidebar from "@/components/dashboard/Sidebar";
import MessagesProviders from "./MessagesProviders";

export default function MessagesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <MessagesProviders>
      <div className="flex h-screen overflow-hidden bg-[#F6F7FB]">
        <Sidebar activePage="Message" />
        <main className="flex-1 overflow-hidden">
          <div className="flex h-full flex-col">{children}</div>
        </main>
      </div>
    </MessagesProviders>
  );
}
