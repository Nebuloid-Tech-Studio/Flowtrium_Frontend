"use client";

import { OrganizationBrandingRow } from "@/components/dashboard/OrganizationBranding";
import OrganizationLogoUpload from "./OrganizationLogoUpload";

/**
 * Owner-only branding. The logo is uploaded or removed through the existing organization logo endpoints and
 * saves as soon as it changes. The preview renders the same row the sidebar shows, using the company name as
 * it is being typed (before Save Changes) and the saved logo.
 */
export default function OrganizationBrandingPanel({
  logoUrl,
  companyName,
}: {
  logoUrl?: string | null;
  companyName: string;
}) {
  const name = companyName.trim() || null;
  return (
    <section className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-5">
      <h4 className="text-[14px] font-semibold text-[#111827]">Organization Branding</h4>
      <p className="mt-[2px] text-[12px] text-[#6B7280]">
        Shown at the top of the sidebar for everyone in the organization. Logo changes save immediately.
      </p>

      <div className="mt-4 flex flex-wrap items-start gap-8">
        <OrganizationLogoUpload logoUrl={logoUrl} />

        <div className="min-w-0 max-w-full">
          <p className="mb-2 text-[12px] font-medium text-[#374151]">Sidebar preview</p>
          <div className="w-[250px] max-w-full rounded-xl bg-[#030526] px-5 py-4">
            <OrganizationBrandingRow logo={logoUrl ?? null} name={name} />
          </div>
        </div>
      </div>
    </section>
  );
}
