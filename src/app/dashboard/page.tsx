import AlertBanner from "@/components/dashboard/AlertBanner";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import OperationalSummary from "@/components/dashboard/OperationalSummary";
import ProjectsTable from "@/components/dashboard/ProjectsTable";
import RightSidebar from "@/components/dashboard/RightSidebar";
import StatsCards from "@/components/dashboard/StatsCards";
import WelcomeSection from "@/components/dashboard/WelcomeSection";

export default function DashboardPage() {
  return (
    <>
      <DashboardHeader />
      <WelcomeSection />
      <AlertBanner />
      <div
        className="grid gap-4"
        style={{
          gridTemplateColumns: "minmax(0,1fr) 300px",
          alignItems: "start",
        }}
      >
        <div className="min-w-0">
          <OperationalSummary />
          <StatsCards />
          <ProjectsTable />
        </div>
        <div className="min-w-0">
          <RightSidebar />
        </div>
      </div>
    </>
  );
}
