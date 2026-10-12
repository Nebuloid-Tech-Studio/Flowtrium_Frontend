"use client";

import { useCallback, useState } from "react";
import { signout } from "@/lib/api";
import { useAppDispatch } from "@/lib/store/hooks";
import { logout } from "@/lib/store/slices/auth.slice";

/**
 * Shared logout flow used by the settings session card and the sidebar button.
 *
 * Revokes the server session on a best-effort basis (racing a 5s timeout so a
 * dead backend can't block sign-out), then always clears the local session and
 * redirects to the sign-in page.
 */
export function useLogout() {
  const dispatch = useAppDispatch();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = useCallback(async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      await Promise.race([
        signout(),
        new Promise((resolve) => setTimeout(resolve, 5000)),
      ]);
    } catch {
      // Token may already be invalid/expired; local session cleanup still proceeds.
    }

    dispatch(logout());
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    window.location.replace("/");
  }, [dispatch, isLoggingOut]);

  return { handleLogout, isLoggingOut };
}

export default useLogout;
