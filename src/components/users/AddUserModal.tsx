"use client";

import { type FormEvent, useState } from "react";
import { Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { useRoles } from "@/modules/users-permissions/hooks/useRoles";
import { useDepartments } from "@/hooks/use-departments";
import { createUser } from "@/services/user.service";
import UserFormInput from "./UserFormInput";
import UserFormSelect from "./UserFormSelect";
import SkillsSelector from "./SkillsSelector";

interface AddUserModalProps {
  open: boolean;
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

export default function AddUserModal({ open, onClose }: AddUserModalProps) {
  const queryClient = useQueryClient();
  const { roles, isLoading: rolesLoading } = useRoles();
  const { departments, loading: departmentsLoading } = useDepartments();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [roleId, setRoleId] = useState<number | string>("");
  const [departmentId, setDepartmentId] = useState<number | string>("");
  const [designation, setDesignation] = useState("");
  const [skills, setSkills] = useState<string[]>([]);

  const [errors, setErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [successPassword, setSuccessPassword] = useState<string | null>(null);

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

      await queryClient.invalidateQueries({ queryKey: ["users"] });

      if (res.data?.temporaryPassword) {
        setSuccessPassword(res.data.temporaryPassword);
      } else {
        handleClose();
      }
    } catch (err) {
      const apiErr = err as {
        message?: string;
        errors?: string[];
        status?: number;
      };
      if (apiErr?.status === 403) {
        setServerError("Permission denied. You don't have access to create users.");
      } else if (apiErr?.status === 409) {
        setServerError(
          apiErr.message || "User with this email already exists",
        );
      } else if (apiErr?.errors && apiErr.errors.length > 0) {
        setServerError(apiErr.errors[0]);
      } else {
        setServerError(apiErr?.message || "Failed to create user.");
      }
    } finally {
      setSaving(false);
    }
  }

  function handleClose() {
    setFirstName("");
    setLastName("");
    setEmail("");
    setPhoneNumber("");
    setRoleId("");
    setDepartmentId("");
    setDesignation("");
    setSkills([]);
    setErrors({});
    setServerError(null);
    setSuccessPassword(null);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="relative max-h-[90vh] w-[920px] overflow-y-auto rounded-[24px] border border-[#E5E7EB] bg-white p-6 shadow-[0_4px_24px_rgba(0,0,0,0.08)]">
        {/* Header */}
        <div className="mb-5 flex items-start justify-between">
          <div>
            <h2 className="text-[16px] font-semibold text-[#111827]">
              User Management / Users / Add New User
            </h2>
            <p className="mt-1 text-[12px] text-[#6B7280]">
              Create a new user and assign role, department and permissions.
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

        {/* Success Password Display */}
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
                    options={roles.map((r) => ({
                      value: Number(r.id),
                      label: r.name,
                    }))}
                    value={roleId}
                    onChange={setRoleId}
                    error={errors.roleId}
                    loading={rolesLoading}
                  />
                  <UserFormSelect
                    label="Departments"
                    required
                    placeholder="Select Department"
                    options={departments.map((d) => ({
                      value: d.id,
                      label: d.name,
                    }))}
                    value={departmentId}
                    onChange={setDepartmentId}
                    error={errors.departmentId}
                    loading={departmentsLoading}
                  />
                  <UserFormSelect
                    label="Designation"
                    required
                    placeholder="Select Designation"
                    options={[
                      { value: "Software Engineer", label: "Software Engineer" },
                      { value: "Senior Software Engineer", label: "Senior Software Engineer" },
                      { value: "Tech Lead", label: "Tech Lead" },
                      { value: "Product Manager", label: "Product Manager" },
                      { value: "UI/UX Designer", label: "UI/UX Designer" },
                      { value: "DevOps Engineer", label: "DevOps Engineer" },
                      { value: "QA Engineer", label: "QA Engineer" },
                      { value: "Data Analyst", label: "Data Analyst" },
                      { value: "Business Analyst", label: "Business Analyst" },
                      { value: "Project Manager", label: "Project Manager" },
                    ]}
                    value={designation}
                    onChange={(v) => setDesignation(String(v))}
                    error={errors.designation}
                  />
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
                  <UserFormInput
                    label="Employee ID"
                    placeholder="Auto Generated Employee Id"
                    value=""
                    onChange={() => {}}
                    disabled
                  />
                  <SkillsSelector skills={skills} onChange={setSkills} />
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
                className="inline-flex h-[42px] w-[140px] items-center justify-center rounded-[10px] bg-[#5665F8] text-[14px] font-medium text-white transition-colors hover:bg-[#4755E0]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className={cn(
                  "inline-flex h-[42px] w-[140px] items-center justify-center gap-2 rounded-[10px] text-[14px] font-medium text-white transition-colors",
                  saving
                    ? "cursor-not-allowed bg-[#5665F8]/60"
                    : "bg-[#5665F8] hover:bg-[#4755E0]",
                )}
              >
                {saving && (
                  <Loader2 className="h-[16px] w-[16px] animate-spin" />
                )}
                {saving ? "Creating..." : "Next"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
