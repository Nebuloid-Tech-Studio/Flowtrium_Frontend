"use client";

import { useEffect, useState } from "react";
import { authFetch, decodeAccessToken } from "@/lib/utils";

const CHANGE_EVENT = "flowtrium:permissions-changed";
let cache: { userId: number; expiresAt: number; promise: Promise<string[]> } | null = null;

export function invalidatePermissions() {
  cache = null;
  window.dispatchEvent(new Event(CHANGE_EVENT));
  try { localStorage.setItem(CHANGE_EVENT, String(Date.now())); } catch { /* Same-tab refresh still works. */ }
}

function loadPermissions(): Promise<string[]> {
  const userId = decodeAccessToken()?.userId;
  if (!userId) return Promise.resolve([]);
  if (cache?.userId === userId && cache.expiresAt > Date.now()) return cache.promise;
  const promise = authFetch("/auth/me").then(async (response) => {
    if (!response.ok) throw new Error("Unable to load permissions");
    const body = await response.json();
    return (body.data?.permissions ?? []) as string[];
  }).catch(() => { cache = null; return [] as string[]; });
  cache = { userId, expiresAt: Date.now() + 15000, promise };
  return promise;
}

/** Effective workspace role permissions with this user's overrides applied. */
export function usePermissions(enabled = true): string[] | null {
  const [permissions, setPermissions] = useState<string[] | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    let revision = 0;
    function refresh() {
      const request = ++revision;
      loadPermissions().then((list) => {
        if (!cancelled && request === revision) setPermissions(list);
      });
    }
    function changed() { cache = null; refresh(); }
    function storage(event: StorageEvent) {
      if (event.key === CHANGE_EVENT || event.key === "accessToken") changed();
    }
    refresh();
    const interval = window.setInterval(refresh, 30000);
    window.addEventListener("focus", changed);
    window.addEventListener(CHANGE_EVENT, changed);
    window.addEventListener("storage", storage);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
      window.removeEventListener("focus", changed);
      window.removeEventListener(CHANGE_EVENT, changed);
      window.removeEventListener("storage", storage);
    };
  }, [enabled]);
  return permissions;
}
