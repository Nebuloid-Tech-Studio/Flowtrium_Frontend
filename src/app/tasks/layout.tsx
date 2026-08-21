import Sidebar from "@/components/dashboard/Sidebar";
import TasksProviders from "./TasksProviders";

export default function TasksLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <TasksProviders>
      <div className="flex h-screen overflow-hidden bg-[#F6F7FB]">
        <Sidebar activePage="Task" />
        <main className="flex-1 overflow-auto">
          <div className="mx-auto w-full max-w-[1750px] p-5">{children}</div>
        </main>
      </div>
    </TasksProviders>
  );
}
