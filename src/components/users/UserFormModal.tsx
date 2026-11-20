"use client";

import { type FormEvent, useEffect, useState } from "react";
import { Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRoles } from "@/modules/users-permissions/hooks/useRoles";
import { decodeAccessToken } from "@/lib/utils";
import { useDepartments } from "@/hooks/use-departments";
import { createUser, updateUser } from "@/services/user.service";
import { getDepartmentById } from "@/services/department.service";
import type { User } from "@/types/user";
import UserFormInput from "./UserFormInput";
import UserFormSelect from "./UserFormSelect";
import SkillsSelector from "./SkillsSelector";

interface UserFormModalProps {
  open: boolean;
  mode: "create" | "edit";
  user?: User | null;
  onClose: () => void;
}

interface FormErrors {
  firstName?: string;
  lastName?: string;
  email?: string;
  phoneNumber?: string;
  roleId?: string;
  departmentId?: string;
  designation?: string;
}

const CUSTOM_DESIGNATION = "__custom__";

function parseSkills(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

export default function UserFormModal({
  open,
  mode,
  user,
  onClose,
}: UserFormModalProps) {
  const queryClient = useQueryClient();
  const { roles, isLoading: rolesLoading } = useRoles();
  // The Owner's role and your own role stay as they are; nobody is made Owner here.
  const [myUserId, setMyUserId] = useState<number | null>(null);
  useEffect(() => {
    setMyUserId(decodeAccessToken()?.userId ?? null);
  }, []);
  const editingOwner = mode === "edit" && (user?.role?.name ?? "").toLowerCase() === "owner";
  const editingSelf = mode === "edit" && !!user && myUserId !== null && Number(user.id) === myUserId;
  const roleLocked = editingOwner || editingSelf;
  const roleOptions = roles
    .filter((r) => roleLocked || r.name.toLowerCase() !== "owner")
    .map((r) => ({ value: Number(r.id), label: r.name }));
  const { departments, loading: departmentsLoading } = useDepartments();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [roleId, setRoleId] = useState<number | string>("");
  const [departmentId, setDepartmentId] = useState<number | string>("");
  const departmentQuery = useQuery({
    queryKey: ["departments", Number(departmentId)],
    queryFn: () => getDepartmentById(Number(departmentId)),
    enabled: open && !!departmentId,
    staleTime: 0,
    retry: 1,
  });
  const [designation, setDesignation] = useState("");
  const [customDesignation, setCustomDesignation] = useState(false);
  const [skills, setSkills] = useState<string[]>([]);
  const [employeeCode, setEmployeeCode] = useState("");
  const [status, setStatus] = useState<string>("ACTIVE");

  const [errors, setErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [successPassword, setSuccessPassword] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setServerError(null);
    setSuccessPassword(null);

    if (mode === "edit" && user) {
      const names = (user.name || "").split(" ");
      setFirstName(user.firstName || names[0] || "");
      setLastName(user.lastName || names.slice(1).join(" ") || "");
      setEmail(user.email || "");
      setPhoneNumber(user.phoneNumber || "");
      setRoleId(Number(user.role?.id) || "");
      setDepartmentId(Number(user.department?.id) || "");
      setDesignation(user.designation || "");
      setCustomDesignation(false);
      setSkills(parseSkills(user.skills));
      setEmployeeCode(user.employeeCode || "");
      setStatus(user.status || "ACTIVE");
    } else {
      setFirstName("");
      setLastName("");
      setEmail("");
      setPhoneNumber("");
      setRoleId("");
      setDepartmentId("");
      setDesignation("");
      setCustomDesignation(false);
      setSkills([]);
      setEmployeeCode("");
      setStatus("ACTIVE");
    }
  }, [open, mode, user]);

  if (!open) return null;

  function validate(): boolean {
    const newErrors: FormErrors = {};

    if (!firstName.trim()) {
      newErrors.firstName = "First name is required";
    }
    if (!lastName.trim()) {
      newErrors.lastName = "Last name is required";
    }
    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Invalid email format";
    }
    if (!phoneNumber.trim()) {
      newErrors.phoneNumber = "Phone number is required";
    }
    if (!roleId) {
      newErrors.roleId = "Role is required";
    }
    if (!departmentId) {
      newErrors.departmentId = "Department is required";
    }
    if (!designation.trim()) {
      newErrors.designation = "Designation is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setServerError(null);
    setSuccessPassword(null);

    if (!validate()) return;

    setSaving(true);
    try {
      if (mode === "edit" && user) {
        // Send the email only when the person actually changed it. A case-only difference counts as unchanged, as on
        // the server, so an unrelated edit (name, role, department...) can never rewrite the stored address.
        const emailChanged = email.trim().toLowerCase() !== (user.email ?? "").trim().toLowerCase();
        await updateUser(Number(user.id), {
          name: `${firstName.trim()} ${lastName.trim()}`.trim(),
          ...(emailChanged ? { email: email.trim() } : {}),
          phoneNumber: phoneNumber.trim(),
          roleId: Number(roleId),
          departmentId: departmentId ? Number(departmentId) : null,
          designation: designation.trim() || undefined,
          skills,
          status,
        });
        queryClient.invalidateQueries({ queryKey: ["users"] });
        handleClose();
      } else {
        const res = await createUser({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim(),
          phoneNumber: phoneNumber.trim(),
          roleId: Number(roleId),
          departmentId: departmentId ? Number(departmentId) : undefined,
          designation: designation.trim() || undefined,
          skills: skills.length > 0 ? skills : undefined,
        });

        queryClient.invalidateQueries({ queryKey: ["users"] });

        if (res.data?.temporaryPassword) {
          setSuccessPassword(res.data.temporaryPassword);
        } else {
          handleClose();
        }
      }
    } catch (err) {
      const apiErr = err as {
        message?: string;
        errors?: string[];
        status?: number;
      };
      if (apiErr?.status === 403) {
        setServerError(
          "Permission denied. You don't have access to create users.",
        );
      } else if (apiErr?.status === 409) {
        setServerError(apiErr.message || "User with this email already exists");
      } else if (apiErr?.errors && apiErr.errors.length > 0) {
        setServerError(apiErr.errors[0]);
      } else {
        setServerError(apiErr?.message || "Failed to save user.");
      }
    } finally {
      setSaving(false);
    }
  }

  function handleClose() {
    setErrors({});
    setServerError(null);
    setSuccessPassword(null);
    onClose();
  }

  const isEdit = mode === "edit";

  // Fetch the selected department independently of the paginated department list.
  // Existing personal titles remain editable through "Custom...".
  const selectedDepartment = departmentQuery.data?.data;
  const designationList = selectedDepartment?.designations ?? [];
  const departmentOptions = departments.map((d) => ({ value: d.id, label: d.name }));
  if (selectedDepartment && !departmentOptions.some((d) => Number(d.value) === Number(selectedDepartment.id))) {
    departmentOptions.push({ value: selectedDepartment.id, label: selectedDepartment.name });
  }
  const isCustomDesignation =
    customDesignation || (!!designation && !designationList.includes(designation));
  const allDesignationOptions = [
    ...designationList.map((d) => ({ value: d, label: d })),
    { value: CUSTOM_DESIGNATION, label: "Custom..." },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="relative max-h-[90vh] w-[920px] overflow-y-auto rounded-[24px] border border-[#E5E7EB] bg-white p-6 shadow-[0_4px_24px_rgba(0,0,0,0.08)]">
        {/* Header */}
        <div className="mb-5 flex items-start justify-between">
          <div>
            <h2 className="text-[16px] font-semibold text-[#111827]">
              User Management / Users / {isEdit ? "Edit User" : "Add New User"}
            </h2>
            <p className="mt-1 text-[12px] text-[#6B7280]">
              {isEdit
                ? "Update user information, role, department and permissions."
                : "Create a new user and assign role, department and permissions."}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="flex h-[36px] w-[36px] items-center justify-center rounded-lg border border-[#E5E7EB] text-[#6B7280] transition-colors hover:bg-gray-50"
          >
            <X className="h-[16px] w-[16px]" />
          </button>
        </div>

        {/* Success Password Display (create mode only) */}
        {successPassword && (
          <div className="mb-5 rounded-[12px] border border-[#D1FAE5] bg-[#ECFDF5] p-4">
            <p className="text-[13px] font-medium text-[#065F46]">
              User created successfully!
            </p>
            <p className="mt-1 text-[13px] text-[#047857]">
              Temporary Password:{" "}
              <span className="rounded bg-white px-2 py-0.5 font-mono font-semibold text-[#111827] shadow-sm">
                {successPassword}
              </span>
            </p>
            <p className="mt-1 text-[11px] text-[#6B7280]">
              Share this password with the user. It will not be shown again.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-3 inline-flex h-[34px] items-center rounded-[10px] bg-[#059669] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#047857]"
            >
              Done
            </button>
          </div>
        )}

        {/* Form Card */}
        {!successPassword && (
          <form onSubmit={handleSubmit}>
            <div className="rounded-[14px] border border-[#E5E7EB] p-5">
              <h3 className="mb-4 text-[14px] font-semibold text-[#111827]">
                User Information
              </h3>

              <div className="grid grid-cols-2 gap-x-12 gap-y-[18px]">
                {/* Left Column */}
                <div className="space-y-[18px]">
                  <UserFormInput
                    label="First Name"
                    required
                    placeholder="Enter First Name"
                    value={firstName}
                    onChange={setFirstName}
                    error={errors.firstName}
                  />
                  <UserFormInput
                    label="Email Address"
                    required
                    placeholder="Enter Email Address"
                    value={email}
                    onChange={setEmail}
                    error={errors.email}
                    type="email"
                  />
                  <UserFormSelect
                    label="User Type"
                    required
                    placeholder="Select Role"
                    options={roleOptions}
                    value={roleId}
                    onChange={setRoleId}
                    error={errors.roleId}
                    loading={rolesLoading}
                    disabled={roleLocked}
                    hint={
                      editingOwner
                        ? "The Owner's role can't be changed."
                        : editingSelf
                          ? "You can't change your own role."
                          : undefined
                    }
                  />
                  <UserFormSelect
                    label="Departments"
                    required
                    placeholder="Select Department"
                    options={departmentOptions}
                    value={departmentId}
                    onChange={setDepartmentId}
                    error={errors.departmentId}
                    loading={departmentsLoading}
                  />
                  <UserFormSelect
                    label="Designation"
                    required
                    placeholder="Select Designation"
                    options={allDesignationOptions}
                    value={isCustomDesignation ? CUSTOM_DESIGNATION : designation}
                    onChange={(v) => {
                      if (v === CUSTOM_DESIGNATION) {
                        setCustomDesignation(true);
                        if (designationList.includes(designation)) setDesignation("");
                      } else {
                        setCustomDesignation(false);
                        setDesignation(String(v));
                      }
                    }}
                    error={isCustomDesignation ? undefined : errors.designation}
                    loading={departmentQuery.isFetching}
                    disabled={!departmentId || departmentQuery.isError}
                    hint={
                      departmentQuery.isError
                        ? "Could not load this department's designations. Reopen the form to retry."
                        : !departmentId
                          ? "Select a department first."
                          : designationList.length === 0
                            ? "No designations saved for this department. Add them in Departments or choose Custom."
                            : undefined
                    }
                  />
                  {isCustomDesignation && (
                    <UserFormInput
                      label="Custom designation"
                      required
                      placeholder="Type the job title"
                      value={designation}
                      onChange={setDesignation}
                      error={errors.designation}
                    />
                  )}
                </div>

                {/* Right Column */}
                <div className="space-y-[18px]">
                  <UserFormInput
                    label="Last Name"
                    required
                    placeholder="Enter Last Name"
                    value={lastName}
                    onChange={setLastName}
                    error={errors.lastName}
                  />
                  <div className="flex flex-col">
                    <label className="mb-[6px] text-[13px] font-medium text-[#374151]">
                      Phone Number
                      <span className="ml-[2px] text-[#EF4444]">*</span>
                    </label>
                    <div className="flex">
                      <div className="flex h-[42px] items-center gap-1.5 rounded-l-[10px] border border-r-0 border-[#b8bdf8] bg-[#F9FAFB] px-3">
                        <span className="text-[14px]">🇮🇳</span>
                        <span className="text-[13px] text-[#374151]">+91</span>
                      </div>
                      <input
                        type="tel"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="Enter Phone Number"
                        className={`h-[42px] flex-1 rounded-r-[10px] border bg-white px-3 text-[13px] text-[#111827] outline-none transition-colors ${
                          errors.phoneNumber
                            ? "border-[#EF4444] focus:border-[#EF4444]"
                            : "border-[#b8bdf8] focus:border-[#5665F8]"
                        }`}
                      />
                    </div>
                    {errors.phoneNumber && (
                      <p className="mt-1 text-[12px] text-[#EF4444]">
                        {errors.phoneNumber}
                      </p>
                    )}
                  </div>

                  <SkillsSelector skills={skills} designation={designation} onChange={setSkills} />
                  {isEdit && (
                    <UserFormSelect
                      label="Status"
                      placeholder="Select Status"
                      options={[
                        { value: "ACTIVE", label: "Active" },
                        { value: "INACTIVE", label: "Inactive" },
                      ]}
                      value={status}
                      onChange={(v) => setStatus(String(v))}
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Server Error */}
            {serverError && (
              <div className="mt-3 rounded-[10px] border border-[#FEE2E2] bg-[#FEF2F2] px-4 py-3">
                <p className="text-[13px] font-medium text-[#DC2626]">
                  {serverError}
                </p>
              </div>
            )}

            {/* Actions */}
            <div className="mt-5 flex items-center justify-between">
              <button
                type="button"
                onClick={handleClose}
                className="inline-flex h-[38px] w-[140px] items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[13px] font-medium text-[#374151] transition-colors hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className={cn(
                  "inline-flex h-[38px] w-[140px] items-center justify-center gap-2 rounded-lg text-[13px] font-medium text-white transition-colors",
                  saving
                    ? "cursor-not-allowed bg-[#030526]/60"
                    : "bg-[#030526] hover:bg-[#0a0f3a]",
                )}
              >
                {saving && (
                  <Loader2 className="h-[16px] w-[16px] animate-spin" />
                )}
                {saving
                  ? isEdit
                    ? "Saving..."
                    : "Creating..."
                  : isEdit
                    ? "Save Changes"
                    : "Next"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
