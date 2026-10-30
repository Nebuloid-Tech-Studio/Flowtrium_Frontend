import AppShell from "@/components/layout/AppShell";
import TasksProviders from "./TasksProviders";

export default function TasksLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <TasksProviders>
      <AppShell activePage="Tasks">{children}</AppShell>
    </TasksProviders>
  );
}
