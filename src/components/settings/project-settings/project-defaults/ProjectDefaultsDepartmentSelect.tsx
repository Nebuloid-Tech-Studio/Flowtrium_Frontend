"use client";

import { ChevronDown } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";
import type { ProjectDefaultDepartment } from "@/types/project-defaults";

interface ProjectDefaultsDepartmentSelectProps {
  value: ProjectDefaultDepartment | null;
  disabled: boolean;
  onChange: (
    dept: ProjectDefaultDepartment | null,
    deptId: number | null,
  ) => void;
}

export default function ProjectDefaultsDepartmentSelect({
  value,
  disabled,
  onChange,
}: ProjectDefaultsDepartmentSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [departments, setDepartments] = useState<ProjectDefaultDepartment[]>(
    [],
  );
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const fetchDepartments = useCallback(async (query: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("limit", "100");
      if (query) params.set("search", query);
      const res = await fetch(`${BASE_URL}/departments?${params.toString()}`, {
        headers: getAuthHeaders(),
      });
      const json = await res.json();
      if (res.ok && json.data?.departments) {
        setDepartments(
          json.data.departments.map(
            (d: { id: number; name: string; code: string }) => ({
              id: d.id,
              name: d.name,
              code: d.code,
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
      fetchDepartments(search);
    }
  }, [open, search, fetchDepartments]);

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

  function handleSelect(dept: ProjectDefaultDepartment) {
    onChange(dept, dept.id);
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
        Default Team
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
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF2FF] text-[12px] font-medium text-[#3B82F6]">
                {value.code}
              </div>
              <span className="flex-1 truncate text-[14px] font-medium text-[#111827]">
                {value.name}
              </span>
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
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                    role="img"
                    aria-label="Clear"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18 18 6M6 6l12 12"
                    />
                  </svg>
                </div>
              )}
            </>
          ) : (
            <span className="flex-1 text-[14px] text-[#9CA3AF]">
              No Default Department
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
                placeholder="Search departments..."
                className="h-9 w-full rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-3 text-[13px] text-[#111827] placeholder-[#9CA3AF] focus:border-[#3B82F6] focus:outline-none focus:ring-1 focus:ring-[#3B82F6]"
              />
            </div>
            <div className="max-h-[240px] overflow-y-auto">
              {loading && (
                <div className="flex items-center justify-center py-4">
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#3B82F6] border-t-transparent" />
                </div>
              )}
              {!loading && departments.length === 0 && (
                <div className="py-4 text-center text-[13px] text-[#9CA3AF]">
                  No departments found
                </div>
              )}
              {!loading &&
                departments.map((dept) => (
                  <button
                    key={dept.id}
                    type="button"
                    onClick={() => handleSelect(dept)}
                    className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-[#F9FAFB] ${
                      value?.id === dept.id ? "bg-[#EEF2FF]" : ""
                    }`}
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF2FF] text-[12px] font-medium text-[#3B82F6]">
                      {dept.code}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium text-[#111827]">
                        {dept.name}
                      </p>
                      <p className="truncate text-[12px] text-[#6B7280]">
                        {dept.code}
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
