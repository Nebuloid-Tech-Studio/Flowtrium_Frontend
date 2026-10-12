"use client";

import { useEffect, useState } from "react";
import { type AssignableUser, getAssignableUsers } from "@/services/user.service";


export function useActiveUsers(): {
  users: AssignableUser[];
  loading: boolean;
} {
  const [users, setUsers] = useState<AssignableUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await getAssignableUsers();
        if (!mounted) return;
        setUsers(res.data ?? []);
      } catch (err) {
        console.error("Failed to load assignable users:", err);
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
