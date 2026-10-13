"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, Loader2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import PageHeader from "@/components/navigation/PageHeader";
import { decodeAccessToken } from "@/lib/utils";
import { updateOrganization } from "../api/updateOrganization";
import OrganizationSidebar from "../components/OrganizationSidebar";
import { useOrganization } from "../hooks/useOrganization";

interface Regional {
  timezone: string;
  dateFormat: string;
  timeFormat: string;
  currency: string;
}

const DEFAULTS: Regional = {
  timezone: "Asia/Kolkata",
  dateFormat: "DD/MM/YYYY",
  timeFormat: "12h",
  currency: "INR",
};

const DATE_FORMATS = ["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"];
const CURRENCIES = [
  { code: "INR", label: "Indian Rupee (INR)" },
  { code: "USD", label: "US Dollar (USD)" },
  { code: "EUR", label: "Euro (EUR)" },
  { code: "GBP", label: "British Pound (GBP)" },
  { code: "AED", label: "UAE Dirham (AED)" },
  { code: "AUD", label: "Australian Dollar (AUD)" },
  { code: "CAD", label: "Canadian Dollar (CAD)" },
  { code: "SGD", label: "Singapore Dollar (SGD)" },
];

const SELECT =
  "h-10 w-full rounded-lg border border-[#D9DBEA] bg-white px-3 text-[14px] outline-none focus:border-[#5665F8] disabled:bg-gray-50 disabled:text-[#6B7280]";
const LABEL = "mb-1 block text-[13px] font-medium text-[#374151]";

function preview(value: Regional): string {
  try {
    const now = new Date();
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: value.timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(now);
    const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
    const date = value.dateFormat
      .replace("DD", get("day"))
      .replace("MM", get("month"))
      .replace("YYYY", get("year"));
    const time = new Intl.DateTimeFormat("en-US", {
      timeZone: value.timezone,
      hour: "2-digit",
      minute: "2-digit",
      hour12: value.timeFormat === "12h",
    }).format(now);
    const money = new Intl.NumberFormat("en", {
      style: "currency",
      currency: value.currency,
    }).format(1234.5);
    return `${date}, ${time} · ${money}`;
  } catch {
    return "";
  }
}

export default function RegionalSettingsPage() {
  const { data: organization, isLoading, error } = useOrganization();
  const queryClient = useQueryClient();
  const [form, setForm] = useState<Regional>(DEFAULTS);
  const [isOwner, setIsOwner] = useState(false);
  const [saved, setSaved] = useState(false);

  // Read after mount: the token is in localStorage, which the server render can't see.
  useEffect(() => {
    setIsOwner(decodeAccessToken()?.role === "OWNER");
  }, []);

  useEffect(() => {
    if (!organization) return;
    setForm({
      timezone: organization.timezone ?? DEFAULTS.timezone,
      dateFormat: organization.dateFormat ?? DEFAULTS.dateFormat,
      timeFormat: organization.timeFormat ?? DEFAULTS.timeFormat,
      currency: organization.currency ?? DEFAULTS.currency,
    });
  }, [organization]);

  const timezones = useMemo(() => {
    try {
      return Intl.supportedValuesOf("timeZone");
    } catch {
      return [DEFAULTS.timezone, "UTC"];
    }
  }, []);

  const save = useMutation({
    mutationFn: () => updateOrganization(form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organization"] });
      setSaved(true);
    },
  });

  function change(field: keyof Regional, value: string) {
    setSaved(false);
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  const saveError = save.error
    ? (save.error as { message?: string; errors?: string[] }).errors?.[0] ||
      (save.error as { message?: string }).message ||
      "Failed to save."
    : null;

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[
          { label: "Settings", href: "/settings" },
          { label: "Organization Settings", href: "/settings/organization" },
        ]}
        title="Regional Settings"
        subtitle="Timezone, date and time format, and currency for your organization."
      />

      <div className="flex gap-4">
        <OrganizationSidebar active="regional-settings" />
        <div className="flex-1 rounded-xl border border-[#E5E7EB] bg-white p-6">
          {isLoading ? (
            <Loader2 className="mx-auto my-12 h-6 w-6 animate-spin text-[#5665F8]" />
          ) : error ? (
            <p className="py-12 text-center text-sm font-medium text-[#EF4444]">
              {(error as { message?: string }).message ||
                "Unable to load organization."}
            </p>
          ) : (
            <>
              <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-[16px] font-semibold text-[#111827]">
                    Regional Settings
                  </h3>
                  <p className="text-[12px] text-[#6B7280]">
                    {isOwner
                      ? "These apply to everyone in the organization."
                      : "Only the Owner can change these."}
                  </p>
                </div>
                {isOwner && (
                  <button
                    type="button"
                    onClick={() => save.mutate()}
                    disabled={save.isPending}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#030526] px-4 text-[13px] font-medium text-white hover:bg-[#0a0f3a] disabled:opacity-50"
                  >
                    {save.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Check className="h-4 w-4" />
                    )}
                    {saved ? "Saved" : "Save Changes"}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="regional-timezone" className={LABEL}>
                    Timezone
                  </label>
                  <select
                    id="regional-timezone"
                    value={form.timezone}
                    disabled={!isOwner}
                    onChange={(e) => change("timezone", e.target.value)}
                    className={SELECT}
                  >
                    {timezones.map((tz) => (
                      <option key={tz} value={tz}>
                        {tz.replaceAll("_", " ")}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="regional-currency" className={LABEL}>
                    Currency
                  </label>
                  <select
                    id="regional-currency"
                    value={form.currency}
                    disabled={!isOwner}
                    onChange={(e) => change("currency", e.target.value)}
                    className={SELECT}
                  >
                    {CURRENCIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="regional-date" className={LABEL}>
                    Date format
                  </label>
                  <select
                    id="regional-date"
                    value={form.dateFormat}
                    disabled={!isOwner}
                    onChange={(e) => change("dateFormat", e.target.value)}
                    className={SELECT}
                  >
                    {DATE_FORMATS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="regional-time" className={LABEL}>
                    Time format
                  </label>
                  <select
                    id="regional-time"
                    value={form.timeFormat}
                    disabled={!isOwner}
                    onChange={(e) => change("timeFormat", e.target.value)}
                    className={SELECT}
                  >
                    <option value="12h">12-hour (2:30 PM)</option>
                    <option value="24h">24-hour (14:30)</option>
                  </select>
                </div>
              </div>

              <p className="mt-5 rounded-lg bg-[#F9FAFB] px-4 py-3 text-[13px] text-[#374151]">
                <span className="font-medium">Preview:</span> {preview(form)}
              </p>

              {saveError && (
                <div className="mt-4 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] font-medium text-[#DC2626]">
                  {saveError}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
