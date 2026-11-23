"use client";

import { Loader2 } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";
import { usePermissions } from "@/hooks/use-permissions";
import { decodeAccessToken, getHomePath, isAccessTokenValid, isSuperAdmin } from "@/lib/utils";
import { canOpenSettingsRoute } from "@/lib/settings-access";

type AuthStatus = "checking" | "authenticated" | "unauthenticated";

const SIGN_IN_PATHS = ["/", "/auth", "/auth/signin"];

// Staff (everyone who is not an Owner or Manager) never open User Management. Projects are open to
// everyone: the server only returns the projects a person is on or holds tasks in.
const STAFF_BLOCKED_ROUTES = ["/user-management"];
const PERMISSION_ROUTES: Record<string, string> = {
  "/attendance": "VIEW_ATTENDANCE",
  "/my-attendance": "VIEW_ATTENDANCE",
  "/reports": "VIEW_REPORTS",
  "/tasks": "VIEW_TASKS",
  "/approvals": "VIEW_APPROVALS",
  "/files-assets": "VIEW_FILES",
  "/activity-logs": "VIEW_TASKS",
  "/user-management/users": "VIEW_USERS",
};

function matchesRoute(pathname: string, route: string): boolean {
  return pathname === route || pathname.startsWith(`${route}/`);
}

const PROTECTED_ROUTES = [
  "/attendance",
  "/my-attendance",
  "/my-leaves",
  "/holiday-calendar",
  "/corrections",
  "/activity-logs",
  "/approvals",
  "/calendar",
  "/dashboard",
  "/departments",
  "/files",
  "/files-assets",
  "/help-support",
  "/messages",
  "/notifications",
  "/projects",
  "/reports",
  "/settings",
  "/tasks",
  "/team-attendance-reports",
  "/tracking",
  "/user-management",
  "/users",
];

function isProtectedPath(pathname: string): boolean {
  return PROTECTED_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

function resolveAuthStatus(): AuthStatus {
  return isAccessTokenValid() ? "authenticated" : "unauthenticated";
}

function AuthLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F6F7FB]">
      <Loader2 className="h-6 w-6 animate-spin text-[#4F46E5]" />
    </div>
  );
}

function RedirectTo({ to }: { to: string }) {
  const router = useRouter();

  useEffect(() => {
    router.replace(to);
  }, [router, to]);

  return <AuthLoading />;
}

export default function AuthGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [resolved, setResolved] = useState<{
    path: string;
    status: AuthStatus;
  } | null>(null);

  useEffect(() => {
    setResolved({ path: pathname, status: resolveAuthStatus() });
  }, [pathname]);

  const status: AuthStatus =
    resolved !== null && resolved.path === pathname
      ? resolved.status
      : "checking";

  const neededPermission = Object.entries(PERMISSION_ROUTES).find(([route]) =>
    matchesRoute(pathname, route),
  )?.[1];
  const isStaff = status === "authenticated" && decodeAccessToken()?.role === "EMPLOYEE";
  const permissions = usePermissions(status === "authenticated" && !!neededPermission);

  const isSignInPage = SIGN_IN_PATHS.includes(pathname);
  const isProtected = isProtectedPath(pathname);

  if (!isSignInPage && !isProtected) {
    return <>{children}</>;
  }

  if (status === "checking") {
    return <AuthLoading />;
  }

  if (isSignInPage) {
    if (status === "authenticated") {
      return <RedirectTo to={getHomePath()} />;
    }
    return <>{children}</>;
  }

  if (status === "unauthenticated") {
    return <RedirectTo to="/auth" />;
  }

  // SuperAdmin has no organization, so the regular app pages have nothing to show them.
  if (isSuperAdmin()) {
    return <RedirectTo to="/super-admin" />;
  }

  // Admin-only settings: a typed URL goes back to the Settings page.
  if (!canOpenSettingsRoute(pathname, decodeAccessToken()?.role)) {
    return <RedirectTo to="/settings" />;
  }

  // Sections hidden from staff in the sidebar: a typed URL goes back to the dashboard.
  if (isStaff && STAFF_BLOCKED_ROUTES.some((route) => matchesRoute(pathname, route))) {
    return <RedirectTo to="/dashboard" />;
  }
  if (neededPermission) {
    if (permissions === null) {
      return <AuthLoading />;
    }
    if (!permissions.includes(neededPermission)) {
      return <RedirectTo to="/dashboard" />;
    }
  }

  return <>{children}</>;
}
