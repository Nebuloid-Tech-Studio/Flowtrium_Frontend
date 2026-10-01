import PageHeader from "@/components/navigation/PageHeader";
import AccountSessionCard from "@/components/settings/AccountSessionCard";
import SettingsGrid from "@/components/settings/SettingsGrid";

export default function SettingsPage() {
  return (
    <div className="space-y-[16px]">
      <PageHeader
        title="Settings"
        subtitle="Manage your workspace and system preferences."
      />
      <SettingsGrid />
      <AccountSessionCard />
    </div>
  );
}
