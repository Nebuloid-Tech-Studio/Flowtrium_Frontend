"use client";

import {
  Activity,
  BarChart3,
  Bell,
  Building2,
  Calendar,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  FileText,
  FolderKanban,
  HelpCircle,
  LayoutDashboard,
  ListChecks,
  MessageSquare,
  Settings,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import Avatar from "@/components/ui/Avatar";
import { cn } from "@/lib/utils";

export default function Sidebar({
  activePage = "Dashboard",
}: {
  activePage?: string;
}) {
  const [collapsed, setCollapsed] = useState(false);

  const mainNav = [
    { label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
    { label: "Projects", icon: FolderKanban, href: "/projects" },
    { label: "Task", icon: ListChecks, href: "#" },
    { label: "User Management", icon: Users, href: "/user-management/users" },
    { label: "Teams", icon: Building2, href: "#" },
    { label: "Calendar", icon: Calendar, href: "#" },
    { label: "Message", icon: MessageSquare, href: "#" },
    { label: "Approvals", icon: CheckSquare, href: "#" },
  ].map((item) => ({ ...item, active: item.label === activePage }));

  const workspaceNav = [
    { label: "File & Assets", icon: FileText, href: "#", active: false },
    { label: "Activity Logs", icon: Activity, href: "#", active: false },
    { label: "Reports", icon: BarChart3, href: "#", active: false },
    { label: "Notifications", icon: Bell, href: "#", active: false },
  ];

  const systemNav = [
    { label: "Settings", icon: Settings, href: "/settings" },
    { label: "Help & Support", icon: HelpCircle, href: "#" },
  ].map((item) => ({ ...item, active: item.label === activePage }));

  return (
    <aside
      className={cn(
        "flex flex-col bg-[#030526] text-white transition-all duration-300",
        collapsed ? "w-[60px]" : "w-[250px]",
      )}
    >
      <div className="flex h-[72px] items-center gap-3 px-5">
        <Image
          src="/logo/logomark.png"
          alt="Flowtrium"
          width={34}
          height={34}
          className="shrink-0"
        />
        {!collapsed && (
          <div className="min-w-0">
            <h1 className="text-base font-bold tracking-tight text-white">
              Flowtrium
            </h1>
            <p className="text-[10px] leading-tight text-gray-400">
              Workflow & Project Management
            </p>
          </div>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-4">
        <Section label="MAIN" collapsed={collapsed}>
          {mainNav.map((item) => (
            <NavItem key={item.label} {...item} collapsed={collapsed} />
          ))}
        </Section>

        <Section label="WORKSPACE" collapsed={collapsed}>
          {workspaceNav.map((item) => (
            <NavItem key={item.label} {...item} collapsed={collapsed} />
          ))}
        </Section>

        <Section label="SYSTEM" collapsed={collapsed}>
          {systemNav.map((item) => (
            <NavItem key={item.label} {...item} collapsed={collapsed} />
          ))}
        </Section>
      </nav>

      <div className="px-3 pb-4">
        <div
          className={cn(
            "flex h-[60px] items-center gap-3 rounded-lg border border-[#3E4054] px-3",
            collapsed && "justify-center",
          )}
        >
          <Avatar initials="AK" size="sm" />
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-medium leading-tight text-white">
                Akshay Kharbanda
              </p>
              <p className="text-[10px] leading-tight text-gray-400">Admin</p>
            </div>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={() => setCollapsed(!collapsed)}
        className="flex items-center justify-center border-t border-white/10 py-2 text-gray-400 hover:text-white transition-colors"
      >
        {collapsed ? (
          <ChevronRight className="h-3 w-3" />
        ) : (
          <ChevronLeft className="h-3 w-3" />
        )}
      </button>
    </aside>
  );
}

function Section({
  label,
  collapsed,
  children,
}: {
  label: string;
  collapsed: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-4">
      {!collapsed && (
        <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-gray-500">
          {label}
        </p>
      )}
      <div className="space-y-0.5">{children}</div>
    </div>
  );
}

function NavItem({
  label,
  icon: Icon,
  active,
  collapsed,
  href,
}: {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  active: boolean;
  collapsed: boolean;
  href?: string;
}) {
  const classes = cn(
    "flex w-[calc(100%-16px)] items-center rounded-lg transition-colors h-10 mx-auto",
    active
      ? "bg-[rgba(173,179,223,0.21)] text-white"
      : "text-gray-400 hover:bg-white/5 hover:text-white",
    collapsed && "justify-center w-auto mx-0",
  );
  const style = !collapsed
    ? { paddingLeft: "14px", paddingRight: "14px" }
    : undefined;

  if (href && href !== "#") {
    return (
      <Link
        href={href}
        className={classes}
        style={style}
        title={collapsed ? label : undefined}
      >
        <Icon className="h-4 w-4 shrink-0" />
        {!collapsed && (
          <span className="ml-2 text-[13px] font-medium">{label}</span>
        )}
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={classes}
      style={style}
      title={collapsed ? label : undefined}
    >
      <Icon className="h-4 w-4 shrink-0" />
      {!collapsed && (
        <span className="ml-2 text-[13px] font-medium">{label}</span>
      )}
    </button>
  );
}
