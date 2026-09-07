import Sidebar from "@/components/dashboard/Sidebar";
import CalendarProviders from "./CalendarProviders";

export default function CalendarLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CalendarProviders>
      <div className="flex h-screen overflow-hidden bg-[#F6F7FB]">
        <Sidebar activePage="Calendar" />
        <main className="flex-1 overflow-auto">
          <div className="mx-auto w-full max-w-[1750px] p-5">{children}</div>
        </main>
      </div>
    </CalendarProviders>
  );
}
