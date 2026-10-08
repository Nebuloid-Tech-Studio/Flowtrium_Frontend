"use client";

import { Loader2 } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";
import { getHomePath, isAccessTokenValid, isSuperAdmin } from "@/lib/utils";

type AuthStatus = "checking" | "authenticated" | "unauthenticated";

const SIGN_IN_PATHS = ["/", "/auth", "/auth/signin"];

const PROTECTED_ROUTES = [
  "/activity-logs",
  "/approvals",
  "/calendar",
  "/dashboard",
  "/departments",
  "/files",
  "/files-assets",
  "/messages",
  "/notifications",
  "/projects",
  "/reports",
  "/settings",
  "/super-admin",
  "/tasks",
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
  const onSuperAdminPage = pathname === "/super-admin" || pathname.startsWith("/super-admin/");
  if (isSuperAdmin() !== onSuperAdminPage) {
    return <RedirectTo to={getHomePath()} />;
  }

  return <>{children}</>;
}
