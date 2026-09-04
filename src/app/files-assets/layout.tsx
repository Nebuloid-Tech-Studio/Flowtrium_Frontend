import Sidebar from "@/components/dashboard/Sidebar";
import FilesAssetsProviders from "./FilesAssetsProviders";

export default function FilesAssetsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <FilesAssetsProviders>
      <div className="flex h-screen overflow-hidden bg-[#F6F7FB]">
        <Sidebar activePage="File & Assets" />
        <main className="flex-1 overflow-auto">
          <div className="mx-auto w-full max-w-[1750px] p-5">{children}</div>
        </main>
      </div>
    </FilesAssetsProviders>
  );
}
