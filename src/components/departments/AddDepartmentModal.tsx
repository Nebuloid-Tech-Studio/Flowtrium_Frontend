"use client";

import { type FormEvent, useEffect, useState, useCallback } from "react";
import { X, ChevronDown, Loader2, Search, UserPlus, Trash2 } from "lucide-react";
import {
  createDepartment,
  updateDepartment,
  getDepartmentOptions,
  getAvailableUsers,
  getDepartmentHeadCandidates,
} from "@/services/department.service";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";

interface DepartmentModalProps {
  open: boolean;
  mode: "create" | "edit";
  departmentId?: number | null;
  onClose: () => void;
  onSaved: () => void;
}

interface FormErrors {
  name?: string;
  code?: string;
}

interface DepartmentOption {
  id: number;
  name: string;
  code: string;
}

interface UserOption {
  id: number;
  name: string;
  email: string;
  designation: string | null;
}

interface Member {
  id: number;
  name: string;
  email: string;
  designation: string | null;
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

export default function AddDepartmentModal({
  open,
  mode,
  departmentId,
  onClose,
  onSaved,
}: DepartmentModalProps) {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [headOfDepartmentId, setHeadOfDepartmentId] = useState<number | null>(
    null,
  );
  const [parentDepartmentId, setParentDepartmentId] = useState<number | null>(
    null,
  );
  const [status, setStatus] = useState<string>("ACTIVE");
  const [members, setMembers] = useState<Member[]>([]);
  const [initialMembers, setInitialMembers] = useState<number[]>([]);
  const [showHeadDropdown, setShowHeadDropdown] = useState(false);
  const [showParentDropdown, setShowParentDropdown] = useState(false);
  const [showMemberPicker, setShowMemberPicker] = useState(false);
  const [memberSearch, setMemberSearch] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const [departmentOptions, setDepartmentOptions] = useState<
    DepartmentOption[]
  >([]);
  const [userOptions, setUserOptions] = useState<UserOption[]>([]);
  const [headCandidates, setHeadCandidates] = useState<UserOption[]>([]);
  const [headSearch, setHeadSearch] = useState("");

  const loadOptions = useCallback(async () => {
    try {
      const [depts, users, heads] = await Promise.all([
        getDepartmentOptions(),
        getAvailableUsers(),
        getDepartmentHeadCandidates(),
      ]);
      if (depts.data) setDepartmentOptions(depts.data);
      if (users.data) setUserOptions(users.data);
      if (heads.data) setHeadCandidates(heads.data);
    } catch {
      // silently fail
    }
  }, []);

  const loadDepartment = useCallback(async () => {
    if (!departmentId) return;
    try {
      const [deptRes, headRes] = await Promise.all([
        fetch(`${BASE_URL}/departments/${departmentId}`, { headers: getAuthHeaders() }),
        getDepartmentHeadCandidates(departmentId),
      ]);
      const deptJson = await deptRes.json();
      if (deptJson.success && deptJson.data) {
        const d = deptJson.data;
        setName(d.name || "");
        setCode(d.code || "");
        setHeadOfDepartmentId(d.headOfDepartment?.id || null);
        setParentDepartmentId(d.parentDepartment?.id || null);
        setStatus(d.status || "ACTIVE");
        if (d.members) {
          setMembers(
            d.members.map((m: Member) => ({
              id: m.id,
              name: m.name,
              email: m.email,
              designation: m.designation,
            })),
          );
          setInitialMembers(d.members.map((m: Member) => m.id));
        }
      }
      if (headRes.data) setHeadCandidates(headRes.data);
    } catch {
      // silently fail
    }
  }, [departmentId]);

  useEffect(() => {
    if (open) {
      setName("");
      setCode("");
      setHeadOfDepartmentId(null);
      setParentDepartmentId(null);
      setStatus("ACTIVE");
      setMembers([]);
      setInitialMembers([]);
      setErrors({});
      setServerError(null);
      setHeadSearch("");
      setMemberSearch("");
      setShowHeadDropdown(false);
      setShowParentDropdown(false);
      setShowMemberPicker(false);
      loadOptions();
      if (mode === "edit" && departmentId) {
        loadDepartment();
      }
    }
  }, [open, mode, departmentId, loadOptions, loadDepartment]);

  if (!open) return null;

  function validate(): boolean {
    const newErrors: FormErrors = {};
    if (!name.trim()) newErrors.name = "Department name is required";
    if (!code.trim()) newErrors.code = "Department code is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    setServerError(null);
    try {
      const data = {
        name: name.trim(),
        code: code.trim().toUpperCase(),
        headOfDepartmentId,
        parentDepartmentId,
        status,
      };

      let deptId = departmentId;
      if (mode === "create") {
        const res = await createDepartment(data);
        deptId = res.data?.id;
      } else if (departmentId) {
        await updateDepartment(departmentId, data);
        deptId = departmentId;
      }

      if (deptId) {
        const currentIds = members.map((m) => m.id);
        const toAdd = currentIds.filter((id) => !initialMembers.includes(id));
        const toRemove = initialMembers.filter(
          (id) => !currentIds.includes(id),
        );

        for (const userId of toAdd) {
          await fetch(`${BASE_URL}/departments/${deptId}/members`, {
            method: "POST",
            headers: getAuthHeaders(),
            body: JSON.stringify({ userIds: [userId] }),
          });
        }
        for (const userId of toRemove) {
          await fetch(`${BASE_URL}/departments/${deptId}/members/${userId}`, {
            method: "DELETE",
            headers: getAuthHeaders(),
          });
        }
      }

      onSaved();
      onClose();
    } catch (err: unknown) {
      const apiErr = err as {
        message?: string;
        status?: number;
        errors?: string[];
      };
      if (apiErr?.status === 409) {
        setServerError(apiErr.message || "Department already exists");
      } else if (apiErr?.errors && apiErr.errors.length > 0) {
        setServerError(apiErr.errors[0]);
      } else {
        setServerError(apiErr?.message || "Failed to save department.");
      }
    } finally {
      setSaving(false);
    }
  }

  const filteredUsers = userOptions.filter(
    (u) =>
      !members.some((m) => m.id === u.id) &&
      (u.name.toLowerCase().includes(memberSearch.toLowerCase()) ||
        u.email.toLowerCase().includes(memberSearch.toLowerCase())),
  );

  const filteredHeadUsers = headCandidates.filter(
    (u) =>
      u.name.toLowerCase().includes(headSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(headSearch.toLowerCase()),
  );

  const selectedHead = headCandidates.find((u) => u.id === headOfDepartmentId);
  const selectedParent = departmentOptions.find(
    (d) => d.id === parentDepartmentId,
  );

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
      <div className="relative flex w-[900px] max-h-[90vh] flex-col rounded-2xl bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#E5E7EB] px-6 py-5">
          <div>
            <h2 className="text-[18px] font-semibold text-[#111827]">
              User Management / Departments /{" "}
              {mode === "create" ? "Add Department" : "Edit Department"}
            </h2>
            <p className="mt-1 text-[13px] text-[#6B7280]">
              {mode === "create"
                ? "Add a new department and assign organizational details."
                : "Update department information and organizational details."}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {mode === "edit" && (
              <button
                type="button"
                className="inline-flex h-[38px] items-center gap-2 rounded-lg bg-[#030526] px-4 text-[13px] font-medium text-white hover:bg-[#0a0f3a] transition-colors"
              >
                Add New Department
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6B7280] hover:bg-gray-100 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto px-6 py-5 space-y-6"
        >
          {/* Section 1: Basic Information */}
          <div className="rounded-xl border border-[#E5E7EB] p-5 space-y-4">
            <h3 className="text-[14px] font-semibold text-[#111827]">
              Basic Information
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-[6px] block text-[13px] font-medium text-[#374151]">
                  Department Name <span className="text-[#EF4444]">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Department Name"
                  className={`h-[42px] w-full rounded-[10px] border ${
                    errors.name ? "border-[#EF4444]" : "border-[#b8bdf8]"
                  } bg-white px-4 text-[13px] text-[#111827] outline-none placeholder:text-[#9CA3AF] focus:border-[#5665F8] transition-colors`}
                />
                {errors.name && (
                  <p className="mt-1 text-[11px] text-[#EF4444]">
                    {errors.name}
                  </p>
                )}
              </div>
              <div>
                <label className="mb-[6px] block text-[13px] font-medium text-[#374151]">
                  Department Code <span className="text-[#EF4444]">*</span>
                </label>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="E.G HR-001"
                  className={`h-[42px] w-full rounded-[10px] border ${
                    errors.code ? "border-[#EF4444]" : "border-[#b8bdf8]"
                  } bg-white px-4 text-[13px] text-[#111827] outline-none placeholder:text-[#9CA3AF] focus:border-[#5665F8] transition-colors uppercase`}
                />
                {errors.code && (
                  <p className="mt-1 text-[11px] text-[#EF4444]">
                    {errors.code}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Section 2: Organizational Structure */}
          <div className="rounded-xl border border-[#E5E7EB] p-5 space-y-4">
            <h3 className="text-[14px] font-semibold text-[#111827]">
              Organizational Structure
            </h3>
            <div className="grid grid-cols-2 gap-4">
              {/* Head Of Department */}
              <div>
                <label className="mb-[6px] block text-[13px] font-medium text-[#374151]">
                  Head Of Department <span className="text-[#EF4444]">*</span>
                </label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setShowHeadDropdown(!showHeadDropdown);
                      setShowParentDropdown(false);
                    }}
                    className="flex h-[42px] w-full items-center justify-between rounded-[10px] border border-[#b8bdf8] bg-white px-4 text-left text-[13px] text-[#111827] outline-none hover:border-[#5665F8] transition-colors"
                  >
                    {selectedHead ? (
                      <div className="flex items-center gap-2">
                        <div
                          className="flex h-7 w-7 items-center justify-center rounded-full text-[9px] font-semibold text-white"
                          style={{
                            backgroundColor:
                              avatarColors[
                                selectedHead.name.charCodeAt(0) %
                                  avatarColors.length
                              ],
                          }}
                        >
                          {getInitials(selectedHead.name)}
                        </div>
                        <div>
                          <p className="text-[13px] font-medium">
                            {selectedHead.name}
                          </p>
                          <p className="text-[10px] text-[#6B7280]">
                            {selectedHead.designation || "No designation"}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <span className="text-[#9CA3AF]">Select Head</span>
                    )}
                    <ChevronDown className="h-4 w-4 text-[#6B7280]" />
                  </button>

                  {showHeadDropdown && (
                    <div className="absolute top-full left-0 z-50 mt-1 w-full rounded-xl border border-[#E5E7EB] bg-white shadow-lg">
                      <div className="p-2">
                        <div className="relative">
                          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]" />
                          <input
                            type="text"
                            value={headSearch}
                            onChange={(e) => setHeadSearch(e.target.value)}
                            placeholder="Search users..."
                            className="h-8 w-full rounded-lg border border-[#E5E7EB] pl-8 pr-3 text-xs text-[#374151] outline-none focus:border-[#5665F8]"
                          />
                        </div>
                      </div>
                      <div className="max-h-[200px] overflow-y-auto px-2 pb-2">
                        {filteredHeadUsers.map((user) => {
                          const colorIdx =
                            user.name.charCodeAt(0) % avatarColors.length;
                          return (
                            <button
                              key={user.id}
                              type="button"
                              onClick={() => {
                                setHeadOfDepartmentId(user.id);
                                setShowHeadDropdown(false);
                                setHeadSearch("");
                              }}
                              className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left hover:bg-[#F3F4F6] transition-colors ${
                                headOfDepartmentId === user.id
                                  ? "bg-[#EEF2FF]"
                                  : ""
                              }`}
                            >
                              <div
                                className="flex h-7 w-7 items-center justify-center rounded-full text-[9px] font-semibold text-white"
                                style={{
                                  backgroundColor: avatarColors[colorIdx],
                                }}
                              >
                                {getInitials(user.name)}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-[13px] font-medium text-[#111827] truncate">
                                  {user.name}
                                </p>
                                <p className="text-[10px] text-[#6B7280] truncate">
                                  {user.designation || "No designation"}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                        {filteredHeadUsers.length === 0 && (
                          <p className="py-2 text-center text-[12px] text-[#9CA3AF]">
                            No users found
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Parent Department */}
              <div>
                <label className="mb-[6px] block text-[13px] font-medium text-[#374151]">
                  Parent Department
                </label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setShowParentDropdown(!showParentDropdown);
                      setShowHeadDropdown(false);
                    }}
                    className="flex h-[42px] w-full items-center justify-between rounded-[10px] border border-[#b8bdf8] bg-white px-4 text-left text-[13px] text-[#111827] outline-none hover:border-[#5665F8] transition-colors"
                  >
                    {selectedParent ? (
                      <span>{selectedParent.name}</span>
                    ) : (
                      <span className="text-[#9CA3AF]">Technology</span>
                    )}
                    <ChevronDown className="h-4 w-4 text-[#6B7280]" />
                  </button>

                  {showParentDropdown && (
                    <div className="absolute top-full left-0 z-50 mt-1 w-full rounded-xl border border-[#E5E7EB] bg-white shadow-lg">
                      <div className="max-h-[200px] overflow-y-auto p-2">
                        <button
                          type="button"
                          onClick={() => {
                            setParentDepartmentId(null);
                            setShowParentDropdown(false);
                          }}
                          className={`flex w-full items-center rounded-lg px-3 py-2 text-left text-[13px] hover:bg-[#F3F4F6] transition-colors ${
                            parentDepartmentId === null
                              ? "bg-[#EEF2FF] font-medium"
                              : "text-[#374151]"
                          }`}
                        >
                          None
                        </button>
                        {departmentOptions
                          .filter(
                            (d) =>
                              !departmentId || d.id !== departmentId,
                          )
                          .map((dept) => (
                            <button
                              key={dept.id}
                              type="button"
                              onClick={() => {
                                setParentDepartmentId(dept.id);
                                setShowParentDropdown(false);
                              }}
                              className={`flex w-full items-center rounded-lg px-3 py-2 text-left text-[13px] hover:bg-[#F3F4F6] transition-colors ${
                                parentDepartmentId === dept.id
                                  ? "bg-[#EEF2FF] font-medium text-[#111827]"
                                  : "text-[#374151]"
                              }`}
                            >
                              {dept.name}
                              <span className="ml-2 text-[10px] text-[#9CA3AF]">
                                {dept.code}
                              </span>
                            </button>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Team Members */}
          <div className="rounded-xl border border-[#E5E7EB] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[14px] font-semibold text-[#111827]">
                Team Members ({members.length})
              </h3>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]" />
                  <input
                    type="text"
                    value={memberSearch}
                    onChange={(e) => setMemberSearch(e.target.value)}
                    placeholder="Search projects, tasks, teams..."
                    className="h-8 w-56 rounded-lg border border-[#E5E7EB] pl-8 pr-3 text-xs text-[#374151] outline-none focus:border-[#5665F8]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowMemberPicker(!showMemberPicker)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#374151] hover:bg-gray-50 transition-colors"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Add Employee
                </button>
                {members.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setMembers([])}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#EF4444] hover:bg-[#FEF2F2] transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                )}
              </div>
            </div>

            {/* Member Picker Dropdown */}
            {showMemberPicker && (
              <div className="rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-3">
                <p className="mb-2 text-[11px] font-medium text-[#6B7280] uppercase">
                  Available Employees
                </p>
                <div className="max-h-[150px] overflow-y-auto space-y-1">
                  {filteredUsers.map((user) => {
                    const colorIdx =
                      user.name.charCodeAt(0) % avatarColors.length;
                    return (
                      <button
                        key={user.id}
                        type="button"
                        onClick={() => {
                          setMembers([...members, user]);
                          setMemberSearch("");
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-white transition-colors"
                      >
                        <div
                          className="flex h-6 w-6 items-center justify-center rounded-full text-[8px] font-semibold text-white"
                          style={{
                            backgroundColor: avatarColors[colorIdx],
                          }}
                        >
                          {getInitials(user.name)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[12px] font-medium text-[#111827] truncate">
                            {user.name}
                          </p>
                          <p className="text-[10px] text-[#6B7280] truncate">
                            {user.email}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                  {filteredUsers.length === 0 && (
                    <p className="py-2 text-center text-[12px] text-[#9CA3AF]">
                      No available employees
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Member List */}
            <div className="max-h-[250px] overflow-y-auto space-y-1">
              {members.map((member) => {
                const colorIdx =
                  member.name.charCodeAt(0) % avatarColors.length;
                return (
                  <div
                    key={member.id}
                    className="flex items-center gap-3 rounded-lg border border-[#E5E7EB] bg-white px-4 py-3 transition-colors hover:bg-[#F9FAFB]"
                  >
                    <input
                      type="checkbox"
                      className="h-[14px] w-[14px] rounded border-[#D9DBEA]"
                    />
                    <div
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[10px] font-semibold text-white"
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
                    <span className="rounded-full bg-[#6B72801A] px-2 py-0.5 text-[10px] font-medium text-[#6B7280]">
                      {member.designation || "Employee"}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setMembers(members.filter((m) => m.id !== member.id))
                      }
                      className="flex h-7 w-7 items-center justify-center rounded-md text-[#6B7280] hover:bg-[#FEF2F2] hover:text-[#EF4444] transition-colors"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
              {members.length === 0 && !showMemberPicker && (
                <p className="py-4 text-center text-[12px] text-[#9CA3AF]">
                  No team members assigned. Click &quot;Add Employee&quot; to
                  add members.
                </p>
              )}
            </div>
          </div>

          {/* Section 4: Department Status */}
          <div className="rounded-xl border border-[#E5E7EB] p-5 space-y-4">
            <h3 className="text-[14px] font-semibold text-[#111827]">
              Department Status
            </h3>
            <div className="flex gap-0 rounded-xl border border-[#E5E7EB] overflow-hidden w-fit">
              {(["ACTIVE", "INACTIVE", "ARCHIVED"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatus(s)}
                  className={`px-6 py-2.5 text-[13px] font-medium transition-colors ${
                    status === s
                      ? s === "ACTIVE"
                        ? "bg-[#22C55E1A] text-[#22C55E]"
                        : s === "INACTIVE"
                          ? "bg-[#6B72801A] text-[#6B7280]"
                          : "bg-[#F59E0B1A] text-[#F59E0B]"
                      : "bg-white text-[#6B7280] hover:bg-[#F9FAFB]"
                  } border-r border-[#E5E7EB] last:border-r-0`}
                >
                  {s === "ACTIVE"
                    ? "Active"
                    : s === "INACTIVE"
                      ? "Inactive"
                      : "Archived"}
                </button>
              ))}
            </div>
          </div>

          {/* Server Error */}
          {serverError && (
            <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] text-[#EF4444]">
              {serverError}
            </div>
          )}
        </form>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-[#E5E7EB] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="h-[38px] rounded-lg border border-[#E5E7EB] bg-white px-5 text-[13px] font-medium text-[#374151] hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving}
            className="inline-flex h-[38px] items-center gap-2 rounded-lg bg-[#030526] px-5 text-[13px] font-medium text-white hover:bg-[#0a0f3a] disabled:opacity-50 transition-colors"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
