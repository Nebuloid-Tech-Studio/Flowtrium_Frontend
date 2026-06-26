import SettingsGrid from "@/components/settings/SettingsGrid";
import SettingsHeader from "@/components/settings/SettingsHeader";

export default function SettingsPage() {
  return (
    <div className="space-y-[16px]">
      <SettingsHeader />
      <SettingsGrid />
    </div>
  );
}
