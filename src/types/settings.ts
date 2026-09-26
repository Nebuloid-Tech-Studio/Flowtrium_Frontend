import type { LucideIcon } from "lucide-react";

export interface SettingsCategory {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  route: string;
  disabled?: boolean;
}
