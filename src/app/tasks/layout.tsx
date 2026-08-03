import Sidebar from "@/components/dashboard/Sidebar";
import TasksProviders from "./TasksProviders";

export default function TasksLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-[#F6F7FB]">
      <Sidebar activePage="Task" />
      <main className="flex-1 overflow-auto">
        <div className="mx-auto w-full max-w-[1750px] p-5">
          <TasksProviders>{children}</TasksProviders>
        </div>
      </main>
    </div>
  );
}
