"use client";

import { useEffect, useState } from "react";
import {
  Bell,
  BookOpen,
  Building2,
  Database,
  FolderKanban,
  Link,
  ListChecks,
  Palette,
  Settings,
  Shield,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import type { SettingsCategory } from "@/types/settings";
import SettingsCard from "./SettingsCard";
import { canOpenSettingsRoute } from "@/lib/settings-access";
import { decodeAccessToken } from "@/lib/utils";

const categories: SettingsCategory[] = [
  {
    id: "general",
    title: "General Settings",
    description:
      "Configure your workspace name, timezone, and regional preferences.",
    icon: Settings,
    route: "/settings/general",
  },
  {
    id: "organization",
    title: "Organization Settings",
    description:
      "Manage your organization details, branding, and workspace structure.",
    icon: Building2,
    route: "/settings/organization",
  },
  {
    id: "users",
    title: "Users & Permissions",
    description:
      "Invite team members, manage roles, and control access levels.",
    icon: Users,
    route: "/settings/users-permissions",
  },
  {
    id: "projects",
    title: "Project Settings",
    description:
      "Set default project templates, workflows, and automation rules.",
    icon: FolderKanban,
    route: "/settings/projects/project-templates",
  },
  {
    id: "security",
    title: "Security Settings",
    description:
      "Manage authentication, SSO, session policies, and audit logs.",
    icon: Shield,
    route: "/settings/security",
    disabled: true,
  },
  {
    id: "tasks",
    title: "Task Settings",
    description:
      "Configure task statuses, priorities, and default assignee rules.",
    icon: ListChecks,
    route: "/settings/tasks",
    disabled: true,
  },
  {
    id: "notifications",
    title: "Notification Settings",
    description: "Choose which in-app notifications you receive.",
    icon: Bell,
    route: "/settings/notifications",
  },
  {
    id: "preferences",
    title: "Preferences",
    description: "Pick your start page and how the calendar opens.",
    icon: SlidersHorizontal,
    route: "/settings/preferences",
  },
  {
    id: "guide",
    title: "Guide",
    description: "Take the onboarding tour or download the PDF guide.",
    icon: BookOpen,
    route: "/settings/guide",
  },
  {
    id: "branding",
    title: "Branding & Customization",
    description: "Customize your workspace with logos, colors, and templates.",
    icon: Palette,
    route: "/settings/branding",
    disabled: true,
  },
  {
    id: "integrations",
    title: "Integrations",
    description: "Connect with third-party tools like Slack, GitHub, and Jira.",
    icon: Link,
    route: "/settings/integrations",
  },
  {
    id: "data",
    title: "Data & Backup",
    description:
      "Export workspace data, manage backups, and configure retention.",
    icon: Database,
    route: "/settings/data",
    disabled: true,
  },
];

export default function SettingsGrid() {
  // The role is read after mounting, since it lives in the browser's saved sign-in.
  const [role, setRole] = useState<string | undefined>(undefined);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setRole(decodeAccessToken()?.role);
    setReady(true);
  }, []);
  const visible = ready
    ? categories.filter((c) => !c.route || canOpenSettingsRoute(c.route, role))
    : [];

  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-white p-6">
      <h2 className="mb-5 text-sm font-semibold text-[#111827]">
        Settings Categories
      </h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {visible.map((category) => (
          <SettingsCard key={category.id} category={category} />
        ))}
      </div>
    </div>
  );
}
