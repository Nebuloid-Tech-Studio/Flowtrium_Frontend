"use client";

import { Check, Loader2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import ImageUploadBox from "@/components/ui/ImageUploadBox";
import type { UserProfile } from "../types/profile.types";

function formatDate(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function displayRole(role: string): string {
  const labels: Record<string, string> = {
    OWNER: "Owner",
    MANAGER: "Manager",
    MEMBER: "Member",
  };
  return labels[role] || role;
}

interface FieldProps {
  label: string;
  children: React.ReactNode;
}

function Field({ label, children }: FieldProps) {
  return (
    <div className="flex flex-col">
      <label className="mb-[6px] text-[12px] font-medium text-[#374151]">
        {label}
      </label>
      {children}
    </div>
  );
}

export default function ProfileForm({
  profile,
  onSave,
  isSaving,
  saveError,
}: {
  profile: UserProfile;
  onSave: (data: { fullName: string; email: string; phone: string }) => void;
  isSaving?: boolean;
  saveError?: string | null;
}) {
  const queryClient = useQueryClient();
  const initial = useMemo(
    () => ({
      fullName: profile.fullName,
      email: profile.email,
      phone: profile.phone || "",
    }),
    [profile],
  );

  const [values, setValues] = useState(initial);

  const hasChanges =
    values.fullName !== initial.fullName ||
    values.email !== initial.email ||
    values.phone !== initial.phone;

  function handleChange(field: keyof typeof values, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSave() {
    await onSave(values);
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-[16px] font-semibold text-[#111827]">
            Personal Profile
          </h3>
          <p className="mt-[2px] text-[12px] text-[#6B7280]">
            Manage your personal information and account details.
          </p>
        </div>
        <button
          type="button"
          disabled={!hasChanges || isSaving}
          onClick={handleSave}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] px-4 text-[13px] font-medium text-[#15803D] transition-colors hover:bg-[#DCFCE7] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Check className="h-4 w-4" />
          )}
          {isSaving ? "Saving..." : "Save Changes"}
        </button>
      </div>

      {saveError && <p className="mt-2 text-xs text-[#EF4444]">{saveError}</p>}

      <div className="mt-6 flex items-start gap-6">
        <ImageUploadBox
          imageUrl={profile.avatar}
          endpoint="/auth/profile/avatar"
          shape="circle"
          placeholder={<UserIcon className="h-8 w-8 text-[#9CA3AF]" />}
          changeLabel="Change Photo"
          onChanged={() => {
            // The picture shows here and in the sidebar.
            queryClient.invalidateQueries({ queryKey: ["profile"] });
            queryClient.invalidateQueries({ queryKey: ["currentUser"] });
          }}
        />

        <div className="grid flex-1 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Field label="Full Name">
            <input
              type="text"
              value={values.fullName}
              onChange={(e) => handleChange("fullName", e.target.value)}
              className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#111827] outline-none transition-colors focus:border-[#4F46E5]"
            />
          </Field>
          <Field label="Email Address">
            <input
              type="email"
              value={values.email}
              onChange={(e) => handleChange("email", e.target.value)}
              className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#111827] outline-none transition-colors focus:border-[#4F46E5]"
            />
          </Field>
          <Field label="Mobile Number">
            <input
              type="tel"
              value={values.phone}
              onChange={(e) => handleChange("phone", e.target.value)}
              className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#111827] outline-none transition-colors focus:border-[#4F46E5]"
            />
          </Field>
          <Field label="Job Title / Designation">
            <div className="flex h-10 w-full items-center rounded-lg border border-[#CBD5E1] bg-[#F9FAFB] px-3 text-[13px] text-[#6B7280]">
              {profile.designation || displayRole(profile.role)}
            </div>
          </Field>
          <Field label="Skills">
            <div className="flex min-h-10 flex-wrap items-center gap-1.5">
              {profile.skills?.length ? profile.skills.map((skill) => <span key={skill} className="rounded-full bg-[#EEF2FF] px-2 py-1 text-xs text-[#4338CA]">{skill}</span>) : <span className="text-xs text-[#6B7280]">No skills added</span>}
            </div>
          </Field>
          <Field label="Member Since">
            <div className="flex h-10 w-full items-center rounded-lg border border-[#CBD5E1] bg-[#F9FAFB] px-3 text-[13px] text-[#6B7280]">
              {formatDate(profile.createdAt)}
            </div>
          </Field>
        </div>
      </div>
    </div>
  );
}

function UserIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}
