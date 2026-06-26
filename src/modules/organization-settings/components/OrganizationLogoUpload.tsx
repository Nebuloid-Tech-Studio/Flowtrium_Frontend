import { Building2 } from "lucide-react";

export default function OrganizationLogoUpload() {
  return (
    <div className="flex flex-col items-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#F8FAFC]">
        <Building2 className="h-8 w-8 text-[#94A3B8]" />
      </div>
      <button
        type="button"
        disabled
        className="mt-3 inline-flex h-8 w-[120px] items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[12px] font-medium text-[#9CA3AF] disabled:cursor-not-allowed"
      >
        Change Logo
      </button>
      <p className="mt-1.5 text-[11px] text-[#9CA3AF]">
        PNG, JPG or SVG. Max 2MB.
      </p>
    </div>
  );
}
