"use client";

import {
  Activity,
  BarChart3,
  Bell,
  Calendar,
  CalendarClock,
  CalendarDays,
  Clock3,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  FileEdit,
  FileText,
  FolderKanban,
  HelpCircle,
  LayoutDashboard,
  ListChecks,
  LogOut,
  MessageSquare,
  PlaneTakeoff,
  Gem,
  Settings,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { sidebarScrollToRestore } from "@/lib/sidebar-scroll";
import Avatar from "@/components/ui/Avatar";
import {
  OrganizationBrandingRow,
  OrganizationLogoBox,
} from "@/components/dashboard/OrganizationBranding";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useLogout } from "@/hooks/use-logout";
import { usePermissions } from "@/hooks/use-permissions";
import { cn, decodeAccessToken } from "@/lib/utils";
import { useUnreadMessages } from "@/hooks/use-unread-messages";
import { useUnreadNotifications } from "@/hooks/use-unread-notifications";
import { APPROVAL_OBLIGATIONS_KEY } from "@/hooks/use-approval-obligations";
import { approvalBadge } from "@/lib/approval-indicators";
import { DASHBOARD_KEY } from "@/hooks/use-dashboard";
import { useQueryClient } from "@tanstack/react-query";
import { useApprovalObligations } from "@/hooks/use-approval-obligations";
import RequestWorkZenAccessModal from "@/components/licensing/RequestWorkZenAccessModal";
import { useTrackingAccess } from "@/hooks/use-tracking-access";
import { useWorkzenLicense } from "@/hooks/use-workzen-license";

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
  /** A red count: work the viewer must decide. */
  badgeTone?: "amber" | "red";
  /** The count could not be loaded: shown as a warning, never as a number. */
  badgeError?: boolean;
  /** A red dot without a number: something inside needs the viewer's attention. */
  dot?: boolean;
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

// Organization-wide attendance is Owner-only and lives on the Reports page (the /attendance route
// still exists for Owners); personal attendance is under YOUR TIME.
const workspaceNavItems: NavItemData[] = [
  { label: "File & Assets", icon: FileText, href: "/files-assets" },
  { label: "Activity Logs", icon: Activity, href: "/activity-logs" },
  { label: "Reports", icon: BarChart3, href: "/reports" },
  { label: "Notifications", icon: Bell, href: "/notifications" },
];

// Everyone's own time in WorkZen: attendance, leaves, holidays, corrections. Every entry opens a
// real page; My Leaves, Holiday Calendar and Corrections show "not yet available" until WorkZen
// exposes those APIs to the integration. Owners also see Team Attendance Reports.
const yourTimeNavItems: NavItemData[] = [
  { label: "My Attendance", icon: CalendarClock, href: "/my-attendance" },
  { label: "My Leaves", icon: PlaneTakeoff, href: "/my-leaves" },
  { label: "Holiday Calendar", icon: CalendarDays, href: "/holiday-calendar" },
  { label: "Corrections", icon: FileEdit, href: "/corrections" },
  { label: "Team Attendance Reports", icon: BarChart3, href: "/team-attendance-reports" },
  // Owner-only, and only when the server says this user may open it (see useTrackingAccess below).
  { label: "Tracking", icon: Clock3, href: "/tracking" },
];

const systemNavItems: NavItemData[] = [
  { label: "Settings", icon: Settings, href: "/settings" },
  { label: "Help & Support", icon: HelpCircle, href: "/help-support" },
];

function hiddenForStaff(permissions: string[] | null): string[] {
  const hidden = ["User Management"];
  if (!permissions?.includes("VIEW_REPORTS")) hidden.push("Reports");
  return hidden;
}

// Each section has its own layout, so moving between sections mounts a new Sidebar. This module-level value is
// kept for the life of the page (client-side navigation), so the menu stays where the person left it.
let rememberedSidebarScrollTop = 0;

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
  const navRef = useRef<HTMLElement>(null);
  // Runs before paint on every render. It puts the menu back where it was once its items exist: the items can arrive
  // after the first render (permissions load), so a restore too early would be clamped to the top.
  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const target = sidebarScrollToRestore(rememberedSidebarScrollTop, nav);
    if (target !== null) nav.scrollTop = target;
  });
  const [openAccordions, setOpenAccordions] = useState<Set<string>>(new Set());
  const { user, isLoading, initials, roleLabel } = useCurrentUser();
  const org = user?.organization;
  const orgLogo = org?.logoUrl || null;
  const orgName = org?.companyName || null;
  const [rememberedOrgLogo, setRememberedOrgLogo] = useState<string | null>(null);
  useEffect(() => {
    try {
      setRememberedOrgLogo(window.localStorage.getItem("flowtrium.organizationLogo"));
    } catch { /* Storage can be unavailable in private browsing. */ }
  }, []);
  useEffect(() => {
    if (!user) return;
    setRememberedOrgLogo(orgLogo);
    try {
      if (orgLogo) window.localStorage.setItem("flowtrium.organizationLogo", orgLogo);
      else window.localStorage.removeItem("flowtrium.organizationLogo");
    } catch { /* Keep the in-memory logo when storage is unavailable. */ }
  }, [user, orgLogo]);
  // Before the user loads, show the last organization's logo. After that, only this organization's logo
  // is shown, so switching organizations never displays the previous one.
  const displayedOrgLogo = user ? orgLogo : rememberedOrgLogo;
  const { handleLogout, isLoggingOut } = useLogout();
  const [tokenRole, setTokenRole] = useState<string | undefined>();

  // Read after mount: the token is in localStorage, which the server render can't see.
  useEffect(() => {
    setTokenRole(decodeAccessToken()?.role);
  }, []);

  // WorkZen licence (UNTESTED). `license.status` is "off" unless the frontend enforcement switch is on, so nothing
  // below changes today's menu until it is. Custom `sections` (the Super Admin menu) are never filtered here.
  const license = useWorkzenLicense();
  // Tracking menu entry (UNTESTED): shown only when the server's own answer is "allowed". Loading, unavailable and
  // denied (including every non-Owner) all leave it out. Nothing here decides access; the server does.
  const tracking = useTrackingAccess();
  const [upgradeOpen, setUpgradeOpen] = useState(false);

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
    Tasks: "VIEW_TASKS", Approvals: "VIEW_APPROVALS",
    "File & Assets": "VIEW_FILES", Reports: "VIEW_REPORTS", "Activity Logs": "VIEW_TASKS",
    "User Management": "VIEW_USERS",
  };
  for (const [label, permission] of Object.entries(permissionMenus)) {
    if (permissions !== null && !permissions.includes(permission)) hidden.push(label);
  }
  if (tracking.status !== "allowed") hidden.push("Tracking");
  // Team Attendance Reports is Owner-only
  if (tokenRole !== "OWNER") hidden.push("Team Attendance Reports");
  // An organization Owner reads everyone's time in Team Attendance Reports, so the personal My Attendance, My Leaves and
  // Corrections entries are hidden for Owners. The role is the organization role from the signed-in token ("OWNER"), which is not the
  // platform Super Admin ("SUPERADMIN"). This hides menu entries only: the routes and their permissions are unchanged.
  if (tokenRole === "OWNER") hidden.push("My Attendance", "My Leaves", "Corrections");
  const unreadChats = useUnreadMessages().total;
  // One count for the viewer's approvals (task reviews and designs, without repeats), and red marks where that work sits.
  const obligationsQuery = useApprovalObligations(!hidden.includes("Approvals"));
  const obligations = obligationsQuery.data;
  // Loading, a successful zero, a count and a failed request are different states; a failure is never shown as a number.
  const approvalsBadge = approvalBadge({
    isPending: obligationsQuery.isPending,
    isError: obligationsQuery.isError,
    total: obligations?.total,
  });
  const queryClient = useQueryClient();
  const projectsWaiting = Object.values(obligations?.byProject ?? {}).some((n) => n > 0);
  const mainNav = mainNavItems
    .filter((item) => !hidden.includes(item.label))
    .map((item) => ({
      ...item,
      badge:
        item.label === "Message"
          ? unreadChats
          : item.label === "Approvals" && approvalsBadge.kind === "count"
            ? approvalsBadge.count
            : undefined,
      badgeTone: item.label === "Approvals" ? ("red" as const) : undefined,
      badgeError: item.label === "Approvals" && approvalsBadge.kind === "error",
      dot:
        (item.label === "Tasks" && (obligations?.taskReviews.total ?? 0) > 0) ||
        (item.label === "Projects" && projectsWaiting),
      active: item.label === activePage,
    }));

  const unreadNotifications = useUnreadNotifications();
  const lastUnread = useRef<number | undefined>(undefined);
  // A new notification (a submission, a resubmission) can change what is waiting: ask again at once, rather than waiting
  // for the fallback. The count only moves when a notification arrives, so this is not a steady stream of requests.
  useEffect(() => {
    void queryClient.invalidateQueries({ queryKey: APPROVAL_OBLIGATIONS_KEY });
    // The dashboard refreshes when the count moves, not on the first render, where its own query has only just started.
    if (lastUnread.current !== undefined && lastUnread.current !== unreadNotifications) {
      void queryClient.invalidateQueries({ queryKey: DASHBOARD_KEY });
    }
    lastUnread.current = unreadNotifications;
  }, [unreadNotifications, queryClient]);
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

  // My Attendance, My Leaves, Holiday Calendar and Corrections are visible to every role except that Owners do not
  // see My Attendance, My Leaves or Corrections (they use Team Attendance Reports). Team Attendance Reports is
  // Owner-only. Both rules are applied through the `hidden` list above.
  const yourTimeNav = yourTimeNavItems
    .filter((item) => !hidden.includes(item.label))
    .map((item) => ({
      ...item,
      active: !!item.href && pathname.startsWith(item.href),
    }));

  // Upgrade Plan call-to-action (drawn between the organization header and the MAIN section, not inside any
  // section). Strict: only a signed-in Owner, only when licensing enforcement is on and the server confirmed the
  // WORKZEN entitlement DISABLED. `license.status` is "disabled" only in that case; it is "off" with the switch off or
  // for a Super Admin, and "loading" or "unavailable" otherwise. Custom `sections` (the Super Admin menu) never get it.
  const showUpgradeCta = !sections && license.status === "disabled" && tokenRole === "OWNER";
  // WORK & TIME is drawn only when the switch is off (today's behaviour) or the entitlement is confirmed ENABLED.
  // While the status is loading, unavailable or disabled, the whole section is left out.
  const navSections: NavSection[] = sections ?? [
    { label: "MAIN", items: mainNav },
    { label: "WORKSPACE", items: workspaceNav },
    ...(license.allowed ? [{ label: "WORK & TIME", items: yourTimeNav }] : []),
    { label: "SYSTEM", items: systemNav },
  ];

  return (
    <aside
      className={cn(
        "flex flex-col bg-[#030526] text-white transition-all duration-300",
        collapsed ? "w-[60px]" : "w-[250px]",
      )}
    >
      <div className="shrink-0">
        <div
          className={cn(
            "flex",
            collapsed ? "justify-center py-4" : "justify-start",
          )}
        >
          <Link href="/dashboard" title="Go to dashboard" className={collapsed ? undefined : "-my-2 -ml-[22px]"}>
            {collapsed ? (
              <Image src="/logo/logomark.png" alt="Flowtrium" width={34} height={34} />
            ) : (
              <Image
                src="/brand/flowtrium-wordmark.png"
                alt="Flowtrium"
                width={246}
                height={82}
                className="h-auto w-[246px]"
                priority
              />
            )}
          </Link>
        </div>
        <div className={cn("border-t border-white/10", collapsed ? "mx-2" : "mx-5")} />
        {collapsed ? (
          <div className="flex justify-center py-3">
            <OrganizationLogoBox logo={displayedOrgLogo} name={orgName} size="sm" />
          </div>
        ) : (
          <div className="px-5 py-2">
            <OrganizationBrandingRow logo={displayedOrgLogo} name={orgName} />
          </div>
        )}
        <div className={cn("border-t border-white/10", collapsed ? "mx-2" : "mx-5")} />
      </div>

      {showUpgradeCta && (
        <div className="shrink-0">
          <div className={collapsed ? "px-2 pt-3" : "px-3 pt-3"}>
            <button
              type="button"
              onClick={() => setUpgradeOpen(true)}
              aria-label="Upgrade Plan: unlock WorkZen + Attendance"
              title={collapsed ? "Upgrade Plan: unlock WorkZen + Attendance" : undefined}
              className={cn(
                "group flex w-full items-center rounded-xl border border-[#D4A72C]/60 bg-[#D4A72C]/15 text-[#FDE9A8] transition-colors",
                "hover:border-[#E8C24F] hover:bg-[#D4A72C]/25",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C24F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#030526]",
                collapsed ? "mx-auto h-10 w-10 justify-center" : "gap-2.5 px-3 py-2.5 text-left",
              )}
            >
              <Gem className="h-4 w-4 shrink-0 text-[#F5C542]" />
              {!collapsed && (
                <>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-semibold leading-tight">Upgrade Plan</span>
                    <span className="mt-0.5 block truncate text-[11px] leading-tight text-[#E9D08A]/80">
                      Unlock WorkZen + Attendance
                    </span>
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#E8C24F] transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </button>
          </div>
          <div className={cn("mt-3 border-t border-white/10", collapsed ? "mx-2" : "mx-5")} />
        </div>
      )}

      <nav
        ref={navRef}
        onScroll={(event) => {
          rememberedSidebarScrollTop = event.currentTarget.scrollTop;
        }}
        className="scrollbar-hidden flex-1 overflow-y-auto px-2 py-4"
      >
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
                  badgeTone={item.badgeTone}
                  badgeError={item.badgeError}
                  dot={item.dot}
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

      {upgradeOpen && (
        <RequestWorkZenAccessModal canRequest={tokenRole === "OWNER"} onClose={() => setUpgradeOpen(false)} />
      )}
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
  badgeTone = "amber",
  badgeError = false,
  dot = false,
}: {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  active: boolean;
  collapsed: boolean;
  href?: string;
  badge?: number;
  badgeTone?: "amber" | "red";
  badgeError?: boolean;
  dot?: boolean;
}) {
  const red = badgeTone === "red";
  const errorMessage = "Approval count unavailable. It will update when the connection returns.";
  const badgeNode = badgeError ? (
    collapsed ? (
      <span
        role="img"
        aria-label={errorMessage}
        title={errorMessage}
        className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#F59E0B]"
      />
    ) : (
      <span
        role="img"
        aria-label={errorMessage}
        title={errorMessage}
        className="ml-auto inline-flex items-center text-[#F59E0B]"
      >
        <AlertTriangle className="h-3.5 w-3.5" />
      </span>
    )
  ) : badge && badge > 0 ? (
      collapsed ? (
        <span
          className={`absolute right-1.5 top-1.5 h-2 w-2 rounded-full ${red ? "bg-[#DC2626]" : "bg-[#F59E0B]"}`}
        />
      ) : (
        <span
          aria-label={red ? `${badge} awaiting your review` : undefined}
          className={`ml-auto rounded-full px-1.5 text-[10px] font-semibold leading-[18px] ${
            red ? "bg-[#DC2626] text-white" : "bg-[#F59E0B] text-[#030526]"
          }`}
        >
          {badge}
        </span>
      )
    ) : dot ? (
      <span
        role="img"
        aria-label="Waiting for your review"
        title="Waiting for your review"
        className={`${collapsed ? "absolute right-1.5 top-1.5" : "ml-auto"} h-2 w-2 rounded-full bg-[#DC2626]`}
      />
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
