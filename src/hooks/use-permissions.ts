"use client";

import { useEffect, useState } from "react";
import { authFetch, decodeAccessToken } from "@/lib/utils";

// One request per signed-in person, shared by every component that asks.
let cache: { userId: number; promise: Promise<string[]> } | null = null;

function loadPermissions(): Promise<string[]> {
  const userId = decodeAccessToken()?.userId;
  if (!userId) return Promise.resolve([]);
  if (cache?.userId === userId) return cache.promise;

  const promise = authFetch("/auth/me")
    .then(async (res) => {
      if (!res.ok) throw new Error("Failed to load permissions");
      const body = await res.json();
      return (body.data?.permissions ?? []) as string[];
    })
    .catch(() => {
      // Don't keep a failed answer: the next page gets a fresh try.
      cache = null;
      return [] as string[];
    });
  cache = { userId, promise };
  return promise;
}

/**
 * What the signed-in person's role may open (for example "VIEW_PROJECTS"), as decided by the
 * server. `null` while it is still loading. Pass `false` to skip the request entirely.
 */
export function usePermissions(enabled = true): string[] | null {
  const [permissions, setPermissions] = useState<string[] | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    loadPermissions().then((list) => {
      if (!cancelled) setPermissions(list);
    });
    return () => {
      cancelled = true;
    };
  }, [enabled]);

  return permissions;
}
