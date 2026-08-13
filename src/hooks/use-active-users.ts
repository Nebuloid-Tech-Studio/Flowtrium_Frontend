"use client";

import { useEffect, useState } from "react";
import { getUsers } from "@/services/user.service";
import type { User } from "@/types/user";

export function useActiveUsers(): {
  users: User[];
  loading: boolean;
} {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await getUsers({ limit: 100, status: "ACTIVE" });
        if (!mounted) return;
        setUsers(res.data?.users ?? []);
      } catch (err) {
        console.error("Failed to load active users:", err);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return { users, loading };
}
