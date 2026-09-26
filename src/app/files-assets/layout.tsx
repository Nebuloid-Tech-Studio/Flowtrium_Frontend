import AppShell from "@/components/layout/AppShell";
import FilesAssetsProviders from "./FilesAssetsProviders";

export default function FilesAssetsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <FilesAssetsProviders>
      <AppShell activePage="File & Assets">{children}</AppShell>
    </FilesAssetsProviders>
  );
}
