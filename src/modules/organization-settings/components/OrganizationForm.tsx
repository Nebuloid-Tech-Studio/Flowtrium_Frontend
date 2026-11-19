"use client";

import { Check, Loader2 } from "lucide-react";
import { useMemo, useState } from "react";
import type { OrganizationSettings } from "../types/organization.types";
import OrganizationBrandingPanel from "./OrganizationBrandingPanel";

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

export default function OrganizationForm({
  organization,
  onSave,
  isSaving,
  saveError,
}: {
  organization: OrganizationSettings | null;
  onSave: (data: OrganizationSettings) => void;
  isSaving?: boolean;
  saveError?: string | null;
}) {
  const _empty: OrganizationSettings = {
    companyName: "",
    legalCompanyName: "",
    websiteUrl: "",
    gstNumber: "",
    vatNumber: "",
    businessAddress: "",
  };

  const initial = useMemo(
    () => ({
      companyName: organization?.companyName ?? "",
      legalCompanyName: organization?.legalCompanyName ?? "",
      websiteUrl: organization?.websiteUrl ?? "",
      gstNumber: organization?.gstNumber ?? "",
      vatNumber: organization?.vatNumber ?? "",
      businessAddress: organization?.businessAddress ?? "",
    }),
    [organization],
  );

  const [values, setValues] = useState(initial);

  const hasChanges = useMemo(
    () =>
      values.companyName !== initial.companyName ||
      values.legalCompanyName !== initial.legalCompanyName ||
      values.websiteUrl !== initial.websiteUrl ||
      values.gstNumber !== initial.gstNumber ||
      values.vatNumber !== initial.vatNumber ||
      values.businessAddress !== initial.businessAddress,
    [values, initial],
  );

  function handleChange(field: keyof OrganizationSettings, value: string) {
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
            Organization Information
          </h3>
          <p className="mt-[2px] text-[12px] text-[#6B7280]">
            Manage your organization&apos;s basic information.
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

      <div className="mt-6 flex flex-col gap-6">
        <OrganizationBrandingPanel logoUrl={organization?.logoUrl} companyName={values.companyName} />

        <div className="grid grid-cols-2 gap-4">
          <Field label="Company Name">
            <textarea
              value={values.companyName}
              onChange={(e) => handleChange("companyName", e.target.value)}
              rows={3}
              className="w-full resize-none rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-[13px] text-[#111827] outline-none transition-colors focus:border-[#4F46E5]"
            />
          </Field>
          <Field label="Legal Company Name">
            <input
              type="text"
              value={values.legalCompanyName}
              onChange={(e) => handleChange("legalCompanyName", e.target.value)}
              className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#111827] outline-none transition-colors focus:border-[#4F46E5]"
            />
          </Field>
          <Field label="Website URL">
            <input
              type="url"
              value={values.websiteUrl}
              onChange={(e) => handleChange("websiteUrl", e.target.value)}
              className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#111827] outline-none transition-colors focus:border-[#4F46E5]"
            />
          </Field>
          <Field label="GST Number">
            <input
              type="text"
              value={values.gstNumber}
              onChange={(e) => handleChange("gstNumber", e.target.value)}
              className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#111827] outline-none transition-colors focus:border-[#4F46E5]"
            />
          </Field>
          <Field label="VAT Number">
            <input
              type="text"
              value={values.vatNumber}
              onChange={(e) => handleChange("vatNumber", e.target.value)}
              className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#111827] outline-none transition-colors focus:border-[#4F46E5]"
            />
          </Field>
          <Field label="Business Address">
            <textarea
              value={values.businessAddress}
              onChange={(e) => handleChange("businessAddress", e.target.value)}
              rows={3}
              className="h-[88px] w-full resize-none rounded-lg border border-[#CBD5E1] bg-white p-3 text-[13px] text-[#111827] outline-none transition-colors focus:border-[#4F46E5]"
            />
          </Field>
        </div>
      </div>
    </div>
  );
}
