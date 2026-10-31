"use client";

import { useEffect, useRef } from "react";

const MIN_GAP_MS = 30_000;

/**
 * Reloads a page's data when the person comes back to it (switches back to the tab or window),
 * so changes made meanwhile — by them elsewhere or by colleagues — show without a manual refresh.
 * At most once every 30 seconds.
 */
export function useRefreshOnReturn(reload: () => unknown): void {
  const reloadRef = useRef(reload);
  reloadRef.current = reload;
  const lastRun = useRef(Date.now());

  useEffect(() => {
    function onReturn() {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - lastRun.current < MIN_GAP_MS) return;
      lastRun.current = Date.now();
      void reloadRef.current();
    }
    window.addEventListener("focus", onReturn);
    document.addEventListener("visibilitychange", onReturn);
    return () => {
      window.removeEventListener("focus", onReturn);
      document.removeEventListener("visibilitychange", onReturn);
    };
  }, []);
}
