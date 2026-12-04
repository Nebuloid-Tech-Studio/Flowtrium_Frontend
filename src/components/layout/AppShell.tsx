import Sidebar, { type NavSection } from "@/components/dashboard/Sidebar";
import AppHeader from "./AppHeader";
import ContentViewport from "./ContentViewport";
import { HeaderActionsProvider } from "./HeaderActionsSlot";
import OnboardingTour from "@/components/onboarding/OnboardingTour";

export default function AppShell({
  activePage,
  fullBleed = false,
  sidebarSections,
  roleCaption,
  children,
}: {
  activePage?: string;
  fullBleed?: boolean;
  sidebarSections?: NavSection[];
  roleCaption?: string;
  children: React.ReactNode;
}) {
  if (fullBleed) {
    return (
      <HeaderActionsProvider>
        <div className="flex h-screen overflow-hidden bg-[#F6F7FB]">
          <Sidebar activePage={activePage} sections={sidebarSections} roleCaption={roleCaption} />
          <main className="min-w-0 flex-1 overflow-hidden">
            <div className="flex h-full flex-col">
              <div className="px-5 pt-4">
                <AppHeader />
              </div>
              <div className="min-h-0 flex-1">{children}</div>
            </div>
          </main>
        </div>
        <OnboardingTour />
      </HeaderActionsProvider>
    );
  }

  return (
    <HeaderActionsProvider>
      <div className="flex h-screen overflow-hidden bg-[#F6F7FB]">
        <Sidebar activePage={activePage} sections={sidebarSections} roleCaption={roleCaption} />
        <ContentViewport>
          <div className="mx-auto w-full max-w-[1750px] px-5 pb-5 pt-4">
            <AppHeader />
            {children}
          </div>
        </ContentViewport>
      </div>
      <OnboardingTour />
    </HeaderActionsProvider>
  );
}
