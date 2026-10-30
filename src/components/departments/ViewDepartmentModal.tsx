"use client";

import { useEffect, useState } from "react";
import { X, Loader2 } from "lucide-react";
import { getDepartmentById } from "@/services/department.service";
import type { DepartmentDetail } from "@/types/department";
import TeamCapacityCard from "./TeamCapacityCard";

interface ViewDepartmentModalProps {
  open: boolean;
  departmentId: number | null;
  onClose: () => void;
}

const avatarColors = [
  "#3B82F6",
  "#EF4444",
  "#8B5CF6",
  "#F59E0B",
  "#22C55E",
  "#EC4899",
  "#14B8A6",
  "#6366F1",
];

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function ViewDepartmentModal({
  open,
  departmentId,
  onClose,
}: ViewDepartmentModalProps) {
  const [department, setDepartment] = useState<DepartmentDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open && departmentId) {
      setLoading(true);
      setError(null);
      setDepartment(null);
      getDepartmentById(departmentId)
        .then((res) => {
          if (res.data) setDepartment(res.data);
        })
        .catch(() => {
          setError("Failed to load department details.");
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [open, departmentId]);

  if (!open) return null;

  const statusLabel =
    department?.status === "ACTIVE"
      ? "Active"
      : department?.status === "INACTIVE"
        ? "Inactive"
        : department?.status === "ARCHIVED"
          ? "Archived"
          : "—";

  const statusColor =
    department?.status === "ACTIVE"
      ? "bg-[#22C55E1A] text-[#22C55E]"
      : department?.status === "INACTIVE"
        ? "bg-[#6B72801A] text-[#6B7280]"
        : department?.status === "ARCHIVED"
          ? "bg-[#EF44441A] text-[#EF4444]"
          : "bg-[#6B72801A] text-[#6B7280]";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        onKeyDown={(e) => {
          if (e.key === "Escape") onClose();
        }}
        role="button"
        tabIndex={0}
        aria-label="Close modal"
      />

      {/* Modal */}
      <div className="relative flex w-[680px] max-h-[85vh] flex-col rounded-2xl bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#E5E7EB] px-6 py-4">
          <div>
            <h2 className="text-[16px] font-semibold text-[#111827]">
              View Department
            </h2>
            <p className="mt-0.5 text-[12px] text-[#6B7280]">
              Read-only department details and team overview.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-[#6B7280] hover:bg-gray-100 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {loading && (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-5 w-5 animate-spin text-[#5665F8]" />
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] text-[#EF4444]">
              {error}
            </div>
          )}

          {department && (
            <>
              {/* Basic Information — name + status inline */}
              <div className="rounded-xl border border-[#E5E7EB] p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-[#9CA3AF]">
                      Department Name
                    </p>
                    <p className="mt-1 text-[18px] font-semibold text-[#111827] leading-tight truncate">
                      {department.name}
                    </p>
                    {department.code && (
                      <p className="mt-0.5 text-[12px] text-[#9CA3AF]">
                        {department.code}
                      </p>
                    )}
                  </div>
                  <span
                    className={`mt-1 shrink-0 inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${statusColor}`}
                  >
                    {statusLabel}
                  </span>
                </div>
              </div>

              {/* Organizational Structure */}
              <div className="rounded-xl border border-[#E5E7EB] p-5">
                <p className="text-[11px] font-medium uppercase tracking-wider text-[#9CA3AF] mb-4">
                  Organizational Structure
                </p>
                <div className="grid grid-cols-2 gap-5">
                  {/* Head Of Department */}
                  <div>
                    <p className="text-[11px] font-medium text-[#6B7280] mb-1.5">
                      Head Of Department
                    </p>
                    {department.headOfDepartment ? (
                      <div className="flex items-center gap-2.5">
                        <div
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white"
                          style={{
                            backgroundColor:
                              avatarColors[
                                department.headOfDepartment.name.charCodeAt(0) %
                                  avatarColors.length
                              ],
                          }}
                        >
                          {getInitials(department.headOfDepartment.name)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-[13px] font-medium text-[#111827] truncate">
                            {department.headOfDepartment.name}
                          </p>
                          <p className="text-[11px] text-[#6B7280] truncate">
                            {department.headOfDepartment.email}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <p className="text-[13px] text-[#9CA3AF]">—</p>
                    )}
                  </div>

                  {/* Parent Department */}
                  <div>
                    <p className="text-[11px] font-medium text-[#6B7280] mb-1.5">
                      Parent Department
                    </p>
                    <p className="text-[13px] text-[#111827]">
                      {department.parentDepartment?.name || (
                        <span className="text-[#9CA3AF]">None</span>
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* Team Members */}
              <div className="rounded-xl border border-[#E5E7EB] p-5">
                <p className="text-[11px] font-medium uppercase tracking-wider text-[#9CA3AF] mb-4">
                  Team Members ({department.members?.length || 0})
                </p>
                {department.members && department.members.length > 0 ? (
                  <div className="max-h-[220px] overflow-y-auto -mx-1 px-1 space-y-0.5">
                    {department.members.map((member) => {
                      const colorIdx =
                        member.name.charCodeAt(0) % avatarColors.length;
                      return (
                        <div
                          key={member.id}
                          className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-[#F9FAFB]"
                        >
                          <div
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold text-white"
                            style={{
                              backgroundColor: avatarColors[colorIdx],
                            }}
                          >
                            {getInitials(member.name)}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-[13px] font-medium text-[#111827] truncate">
                              {member.name}
                            </p>
                            <p className="text-[11px] text-[#6B7280] truncate">
                              {member.email}
                            </p>
                          </div>
                          <span className="shrink-0 rounded-full bg-[#6B72801A] px-2 py-0.5 text-[10px] font-medium text-[#6B7280]">
                            {member.designation ||
                              member.role?.name ||
                              "Employee"}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="py-6 text-center text-[12px] text-[#9CA3AF]">
                    No team members assigned to this department.
                  </p>
                )}
              </div>

              <TeamCapacityCard departmentId={department.id} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
