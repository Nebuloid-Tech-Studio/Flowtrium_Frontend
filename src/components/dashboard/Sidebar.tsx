"use client";

import {
  Activity,
  BarChart3,
  Bell,
  Calendar,
  Clock3,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileText,
  FolderKanban,
  HelpCircle,
  LayoutDashboard,
  ListChecks,
  LogOut,
  MessageSquare,
  Settings,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Avatar from "@/components/ui/Avatar";
import ProfileImage from "@/components/ui/ProfileImage";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useLogout } from "@/hooks/use-logout";
import { usePermissions } from "@/hooks/use-permissions";
import { cn, decodeAccessToken } from "@/lib/utils";
import { useUnreadMessages } from "@/hooks/use-unread-messages";
import { useUnreadNotifications } from "@/hooks/use-unread-notifications";

type SubNavItem = {
  label: string;
  href: string;
};

export type NavItemData = {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
  children?: SubNavItem[];
  badge?: number;
  active?: boolean;
};

export type NavSection = {
  label: string;
  items: NavItemData[];
};

const mainNavItems: NavItemData[] = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
  { label: "Projects", icon: FolderKanban, href: "/projects" },
  { label: "Tasks", icon: ListChecks, href: "/tasks" },
  { label: "Approvals", icon: CheckSquare, href: "/approvals" },
  {
    label: "User Management",
    icon: Users,
    children: [
      { label: "Users", href: "/user-management/users" },
      { label: "Departments", href: "/user-management/departments" },
    ],
  },
  { label: "Calendar", icon: Calendar, href: "/calendar" },
  { label: "Message", icon: MessageSquare, href: "/messages" },
];

const workspaceNavItems: NavItemData[] = [
  { label: "Attendance", icon: Clock3, href: "/attendance" },
  { label: "File & Assets", icon: FileText, href: "/files-assets" },
  { label: "Activity Logs", icon: Activity, href: "/activity-logs" },
  { label: "Reports", icon: BarChart3, href: "/reports" },
  { label: "Notifications", icon: Bell, href: "/notifications" },
];

const systemNavItems: NavItemData[] = [
  { label: "Settings", icon: Settings, href: "/settings" },
  { label: "Help & Support", icon: HelpCircle, href: "/help-support" },
];

function hiddenForStaff(permissions: string[] | null): string[] {
  const hidden = ["User Management"];
  if (!permissions?.includes("VIEW_PROJECTS")) hidden.push("Projects");
  if (!permissions?.includes("VIEW_REPORTS")) hidden.push("Reports");
  return hidden;
}

export default function Sidebar({
  activePage = "Dashboard",
  sections,
  roleCaption,
}: {
  activePage?: string;
  sections?: NavSection[];
  roleCaption?: string;
}) {
  const [collapsed, setCollapsed] = useState(false);

  // On phones and tablets the menu starts as an icon rail, so it doesn't cover the page.
  // It still opens with the toggle; narrowing the window folds it away again.
  useEffect(() => {
    const narrow = window.matchMedia("(max-width: 1023px)");
    if (narrow.matches) setCollapsed(true);
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) setCollapsed(true);
    };
    narrow.addEventListener("change", onChange);
    return () => narrow.removeEventListener("change", onChange);
  }, []);
  const pathname = usePathname();
  const [openAccordions, setOpenAccordions] = useState<Set<string>>(new Set());
  const { user, isLoading, initials, roleLabel } = useCurrentUser();
  const org = (user as { organization?: { logoUrl?: string | null; companyName?: string } } | undefined)
    ?.organization;
  const orgLogo = org?.logoUrl || null;
  const orgName = org?.companyName ?? null;
  const [rememberedOrgLogo, setRememberedOrgLogo] = useState<string | null>(null);
  useEffect(() => {
    try {
      setRememberedOrgLogo(window.localStorage.getItem("flowtrium.organizationLogo"));
    } catch { /* Storage can be unavailable in private browsing. */ }
  }, []);
  useEffect(() => {
    if (!orgLogo) return;
    setRememberedOrgLogo(orgLogo);
    try {
      window.localStorage.setItem("flowtrium.organizationLogo", orgLogo);
    } catch { /* Keep the in-memory logo when storage is unavailable. */ }
  }, [orgLogo]);
  const displayedOrgLogo = orgLogo || rememberedOrgLogo;
  const { handleLogout, isLoggingOut } = useLogout();
  const [tokenRole, setTokenRole] = useState<string | undefined>();

  // Read after mount: the token is in localStorage, which the server render can't see.
  useEffect(() => {
    setTokenRole(decodeAccessToken()?.role);
  }, []);

  useEffect(() => {
    if (pathname.startsWith("/user-management")) {
      setOpenAccordions((prev) => new Set(prev).add("User Management"));
    } else {
      setOpenAccordions((prev) => {
        const next = new Set(prev);
        next.delete("User Management");
        return next;
      });
    }
  }, [pathname]);

  const toggleAccordion = (label: string) => {
    setOpenAccordions((prev) => {
      const next = new Set(prev);
      if (next.has(label)) {
        next.delete(label);
      } else {
        next.add(label);
      }
      return next;
    });
  };

  const permissions = usePermissions(!!tokenRole);
  const hidden = tokenRole === "EMPLOYEE" ? hiddenForStaff(permissions) : [];
  const permissionMenus: Record<string, string> = {
    Attendance: "VIEW_ATTENDANCE",
    Projects: "VIEW_PROJECTS", Tasks: "VIEW_TASKS", Approvals: "VIEW_APPROVALS",
    "File & Assets": "VIEW_FILES", Reports: "VIEW_REPORTS", "Activity Logs": "VIEW_TASKS",
    "User Management": "VIEW_USERS",
  };
  for (const [label, permission] of Object.entries(permissionMenus)) {
    if (permissions !== null && !permissions.includes(permission)) hidden.push(label);
  }
  const unreadChats = useUnreadMessages().total;
  const mainNav = mainNavItems
    .filter((item) => !hidden.includes(item.label))
    .map((item) => ({
      ...item,
      badge: item.label === "Message" ? unreadChats : undefined,
      active: item.label === activePage,
    }));

  const unreadNotifications = useUnreadNotifications();
  const workspaceNav = workspaceNavItems
    .filter((item) => !hidden.includes(item.label))
    .map((item) => ({
      ...item,
      badge: item.label === "Notifications" ? unreadNotifications : undefined,
      active:
        !!item.href && item.href !== "#" && pathname.startsWith(item.href),
    }));

  const systemNav = systemNavItems.map((item) => ({
    ...item,
    active: item.label === activePage,
  }));

  const navSections: NavSection[] = sections ?? [
    { label: "MAIN", items: mainNav },
    { label: "WORKSPACE", items: workspaceNav },
    { label: "SYSTEM", items: systemNav },
  ];

  return (
    <aside
      className={cn(
        "flex flex-col bg-[#030526] text-white transition-all duration-300",
        collapsed ? "w-[60px]" : "w-[250px]",
      )}
    >
      <div className="flex h-[72px] items-center gap-3 px-5">
        {/* The company's own logo when the Owner has set one, otherwise Flowtrium's. */}
        {displayedOrgLogo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <ProfileImage
            src={displayedOrgLogo}
            alt={orgName ?? "Company logo"}
            fallback={<Image src="/logo/logomark.png" alt="Flowtrium" width={34} height={34} />}
            className="h-[34px] w-[34px] shrink-0 rounded-md bg-white object-contain"
          />
        ) : (
          <Image
            src="/logo/logomark.png"
            alt="Flowtrium"
            width={34}
            height={34}
            className="shrink-0"
          />
        )}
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

      <nav className="scrollbar-hidden flex-1 overflow-y-auto px-2 py-4">
        {navSections.map((section) => (
          <Section
            key={section.label}
            label={section.label}
            collapsed={collapsed}
          >
            {section.items.map((item) =>
              item.children ? (
                <NavAccordionItem
                  key={item.label}
                  label={item.label}
                  icon={item.icon}
                  subItems={item.children}
                  collapsed={collapsed}
                  open={openAccordions.has(item.label)}
                  onToggle={() => toggleAccordion(item.label)}
                  pathname={pathname}
                />
              ) : (
                <NavItem
                  key={item.label}
                  label={item.label}
                  icon={item.icon}
                  href={item.href}
                  badge={item.badge}
                  active={!!item.active}
                  collapsed={collapsed}
                />
              ),
            )}
          </Section>
        ))}
      </nav>

      <div className="px-3 pb-4">
        <div
          className={cn(
            "flex h-[60px] items-center gap-3 rounded-lg border border-[#3E4054] px-3",
            collapsed && "justify-center",
          )}
        >
          {isLoading ? (
            <div className="h-7 w-7 animate-pulse rounded-full bg-white/10" />
          ) : (
            <Avatar
              initials={initials}
              src={user?.avatar}
              alt={user?.name}
              size="sm"
            />
          )}
          {!collapsed && (
            <div className="min-w-0 flex-1">
              {isLoading ? (
                <>
                  <div className="mb-1 h-3 w-24 animate-pulse rounded bg-white/10" />
                  <div className="h-2.5 w-14 animate-pulse rounded bg-white/10" />
                </>
              ) : (
                <>
                  <p className="text-[13px] font-medium leading-tight text-white truncate">
                    {user?.name || "Unknown User"}
                  </p>
                  <p className="text-[10px] leading-tight text-gray-400">
                    {roleCaption || roleLabel || "User"}
                  </p>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="px-2 pb-3">
        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className={cn(
            "relative flex w-[calc(100%-16px)] items-center rounded-lg transition-colors h-10 mx-auto text-gray-400 hover:bg-white/5 hover:text-white disabled:opacity-60",
            collapsed && "justify-center w-auto mx-0",
          )}
          style={
            !collapsed
              ? { paddingLeft: "14px", paddingRight: "14px" }
              : undefined
          }
          title={collapsed ? "Logout" : undefined}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed && (
            <span className="ml-2 text-[13px] font-medium">Logout</span>
          )}
        </button>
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
  badge,
}: {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  active: boolean;
  collapsed: boolean;
  href?: string;
  badge?: number;
}) {
  const badgeNode =
    badge && badge > 0 ? (
      collapsed ? (
        <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#F59E0B]" />
      ) : (
        <span className="ml-auto rounded-full bg-[#F59E0B] px-1.5 text-[10px] font-semibold leading-[18px] text-[#030526]">
          {badge}
        </span>
      )
    ) : null;
  const classes = cn(
    "relative flex w-[calc(100%-16px)] items-center rounded-lg transition-colors h-10 mx-auto",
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
        {badgeNode}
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
      {badgeNode}
    </button>
  );
}

function NavAccordionItem({
  label,
  icon: Icon,
  subItems,
  collapsed,
  open,
  onToggle,
  pathname,
}: {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  subItems: { label: string; href: string }[];
  collapsed: boolean;
  open: boolean;
  onToggle: () => void;
  pathname: string;
}) {
  const triggerClasses = cn(
    "flex w-[calc(100%-16px)] items-center rounded-lg transition-colors h-10 mx-auto",
    "text-gray-400 hover:bg-white/5 hover:text-white",
    collapsed && "justify-center w-auto mx-0",
  );
  const triggerStyle = !collapsed
    ? { paddingLeft: "14px", paddingRight: "14px" }
    : undefined;

  return (
    <div>
      <button
        type="button"
        className={triggerClasses}
        style={triggerStyle}
        onClick={onToggle}
        title={collapsed ? label : undefined}
      >
        <Icon className="h-4 w-4 shrink-0" />
        {!collapsed && (
          <>
            <span className="ml-2 text-[13px] font-medium flex-1 text-left">
              {label}
            </span>
            <ChevronDown
              className={cn(
                "h-4 w-4 transition-transform duration-200 ease-in-out",
                open && "rotate-180",
              )}
            />
          </>
        )}
      </button>
      <div
        className={cn(
          "overflow-hidden transition-all duration-200 ease-in-out",
          open ? "max-h-[200px]" : "max-h-0",
        )}
      >
        {subItems.map((subItem) => {
          const isActive = pathname === subItem.href;
          return (
            <Link
              key={subItem.href}
              href={subItem.href}
              className={cn(
                "flex items-center rounded-lg transition-colors h-9 mx-auto text-[13px] font-medium",
                isActive
                  ? "bg-[rgba(173,179,223,0.21)] text-white"
                  : "text-gray-400 hover:bg-white/5 hover:text-white",
                collapsed && "justify-center",
              )}
              style={
                !collapsed
                  ? { paddingLeft: "42px", paddingRight: "14px" }
                  : undefined
              }
              title={collapsed ? subItem.label : undefined}
            >
              {!collapsed && <span>{subItem.label}</span>}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
