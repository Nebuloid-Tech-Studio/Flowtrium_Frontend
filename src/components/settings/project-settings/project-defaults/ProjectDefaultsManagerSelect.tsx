"use client";

import { ChevronDown, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";
import type { ProjectDefaultManager } from "@/types/project-defaults";

interface ProjectDefaultsManagerSelectProps {
  value: ProjectDefaultManager | null;
  disabled: boolean;
  onChange: (
    manager: ProjectDefaultManager | null,
    managerId: number | null,
  ) => void;
}

export default function ProjectDefaultsManagerSelect({
  value,
  disabled,
  onChange,
}: ProjectDefaultsManagerSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState<ProjectDefaultManager[]>([]);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const fetchUsers = useCallback(async (query: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("limit", "50");
      params.set("status", "ACTIVE");
      if (query) params.set("search", query);
      const res = await fetch(`${BASE_URL}/users?${params.toString()}`, {
        headers: getAuthHeaders(),
      });
      const json = await res.json();
      if (res.ok && json.data?.users) {
        setUsers(
          json.data.users.map(
            (u: {
              id: number;
              firstName?: string;
              lastName?: string;
              email: string;
              avatar: string | null;
            }) => ({
              id: u.id,
              firstName: u.firstName || "",
              lastName: u.lastName || "",
              email: u.email,
              avatar: u.avatar,
            }),
          ),
        );
      }
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open) {
      fetchUsers(search);
    }
  }, [open, search, fetchUsers]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
        setSearch("");
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (open && searchRef.current) {
      searchRef.current.focus();
    }
  }, [open]);

  const displayName = value ? `${value.firstName} ${value.lastName}` : "";

  function handleSelect(manager: ProjectDefaultManager) {
    onChange(manager, manager.id);
    setOpen(false);
    setSearch("");
  }

  function handleClear(e: React.MouseEvent) {
    e.stopPropagation();
    onChange(null, null);
  }

  return (
    <div className="space-y-1.5" ref={dropdownRef}>
      <label className="block text-[13px] font-medium text-[#374151]">
        Default Project Manager
      </label>
      <div className="relative">
        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            if (!disabled) setOpen(!open);
          }}
          className={`flex h-[46px] w-full items-center gap-3 rounded-xl border bg-white px-4 text-left transition-colors ${
            open
              ? "border-[#3B82F6] ring-1 ring-[#3B82F6]"
              : "border-[#E5E7EB] hover:border-[#D1D5DB]"
          } ${disabled ? "cursor-not-allowed opacity-50 hover:border-[#E5E7EB]" : ""}`}
        >
          {value ? (
            <>
              {value.avatar ? (
                <img
                  src={value.avatar}
                  alt={displayName}
                  className="h-8 w-8 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EEF2FF] text-[12px] font-medium text-[#3B82F6]">
                  {value.firstName?.[0]}
                  {value.lastName?.[0]}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-medium text-[#111827]">
                  {displayName}
                </p>
                <p className="truncate text-[12px] text-[#6B7280]">
                  {value.email}
                </p>
              </div>
              {!disabled && (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={handleClear}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ")
                      handleClear(e as unknown as React.MouseEvent);
                  }}
                  className="rounded-full p-0.5 text-[#9CA3AF] hover:bg-gray-100 hover:text-[#6B7280] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </div>
              )}
            </>
          ) : (
            <span className="flex-1 text-[14px] text-[#9CA3AF]">
              Select Project Manager
            </span>
          )}
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-[#9CA3AF] transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>

        {open && (
          <div className="absolute z-50 mt-1 w-full rounded-xl border border-[#E5E7EB] bg-white shadow-lg">
            <div className="border-b border-[#E5E7EB] p-2">
              <input
                ref={searchRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search users..."
                className="h-9 w-full rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-3 text-[13px] text-[#111827] placeholder-[#9CA3AF] focus:border-[#3B82F6] focus:outline-none focus:ring-1 focus:ring-[#3B82F6]"
              />
            </div>
            <div className="max-h-[240px] overflow-y-auto">
              {loading && (
                <div className="flex items-center justify-center py-4">
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#3B82F6] border-t-transparent" />
                </div>
              )}
              {!loading && users.length === 0 && (
                <div className="py-4 text-center text-[13px] text-[#9CA3AF]">
                  No users found
                </div>
              )}
              {!loading &&
                users.map((user) => (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => handleSelect(user)}
                    className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-[#F9FAFB] ${
                      value?.id === user.id ? "bg-[#EEF2FF]" : ""
                    }`}
                  >
                    {user.avatar ? (
                      <img
                        src={user.avatar}
                        alt={`${user.firstName} ${user.lastName}`}
                        className="h-8 w-8 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EEF2FF] text-[12px] font-medium text-[#3B82F6]">
                        {user.firstName?.[0]}
                        {user.lastName?.[0]}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium text-[#111827]">
                        {user.firstName} {user.lastName}
                      </p>
                      <p className="truncate text-[12px] text-[#6B7280]">
                        {user.email}
                      </p>
                    </div>
                  </button>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
