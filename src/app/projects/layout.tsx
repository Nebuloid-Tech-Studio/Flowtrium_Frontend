import AppShell from "@/components/layout/AppShell";
import ProjectsProviders from "./ProjectsProviders";

export default function ProjectsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProjectsProviders>
      <AppShell activePage="Projects">{children}</AppShell>
    </ProjectsProviders>
  );
}
