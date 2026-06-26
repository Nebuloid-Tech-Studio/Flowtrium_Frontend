import Sidebar from "@/components/dashboard/Sidebar";

export default function ProjectsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-[#F6F7FB]">
      <Sidebar activePage="Projects" />
      <main className="flex-1 overflow-auto">
        <div className="mx-auto w-full max-w-[1750px] p-5">{children}</div>
      </main>
    </div>
  );
}
