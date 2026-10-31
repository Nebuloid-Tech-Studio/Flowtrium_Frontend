"use client";

import { useRefreshOnReturn } from "@/hooks/use-refresh-on-return";
import { useCallback, useEffect, useState } from "react";
import { getUsers } from "@/services/user.service";
import type { User } from "@/types/user";

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debouncedValue;
}

export function useUsers(initialLimit = 10) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [limit] = useState(initialLimit);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("ACTIVE");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const debouncedSearch = useDebounce(search, 500);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getUsers({
        page,
        limit,
        search: debouncedSearch || undefined,
        roleId: roleFilter || undefined,
        departmentId: departmentFilter || undefined,
        status: statusFilter || undefined,
      });
      if (res.data) {
        setUsers(res.data.users);
        setTotal(res.data.pagination.total);
        setTotalPages(Math.ceil(res.data.pagination.total / limit));
      }
    } catch (err: unknown) {
      console.error("Failed to fetch users:", err);
      const apiErr = err as { message?: string; status?: number };
      if (apiErr?.status === 403) {
        setError("ACCESS_DENIED");
      } else {
        setError(apiErr?.message || "Unable to load users.");
      }
    } finally {
      setLoading(false);
    }
  }, [page, limit, debouncedSearch, roleFilter, departmentFilter, statusFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Show changes made meanwhile when the person comes back to the page.
  useRefreshOnReturn(fetchData);

  const totalUsers = total;
  const admins = users.filter(
    (u) => u.role?.name === "Admin" || u.role?.name === "OWNER",
  ).length;
  const managers = users.filter((u) => u.role?.name === "Manager").length;
  const employees = users.filter((u) => u.role?.name === "Employee").length;
  const freelancers = users.filter((u) => u.role?.name === "Freelancer").length;

  return {
    users,
    loading,
    error,
    page,
    setPage: (p: number) => {
      setPage(p);
    },
    total,
    totalPages,
    search,
    setSearch: (s: string) => {
      setSearch(s);
      setPage(1);
    },
    roleFilter,
    setRoleFilter: (r: string) => {
      setRoleFilter(r);
      setPage(1);
    },
    departmentFilter,
    setDepartmentFilter: (d: string) => {
      setDepartmentFilter(d);
      setPage(1);
    },
    statusFilter,
    setStatusFilter: (s: string) => {
      setStatusFilter(s);
      setPage(1);
    },
    totalUsers,
    admins,
    managers,
    employees,
    freelancers,
    refetch: fetchData,
  };
}
