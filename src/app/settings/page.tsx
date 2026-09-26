import SettingsGrid from "@/components/settings/SettingsGrid";
import PageHeader from "@/components/navigation/PageHeader";

export default function SettingsPage() {
  return (
    <div className="space-y-[16px]">
      <PageHeader
        title="Settings"
        subtitle="Manage your workspace and system preferences."
      />
      <SettingsGrid />
    </div>
  );
}
