import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { SettingsCategory } from "@/types/settings";

export default function SettingsCard({
  category,
}: {
  category: SettingsCategory;
}) {
  const Icon = category.icon;

  if (category.disabled) {
    return (
      <div className="flex h-[76px] cursor-default items-center rounded-[10px] border border-[#E5E7EB] bg-white p-4 opacity-60">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF2FF]">
          <Icon className="h-[18px] w-[18px] text-[#4F46E5]" />
        </div>
        <div className="ml-3 flex-1">
          <p className="text-[13px] font-semibold leading-[18px] text-[#111827]">
            {category.title}
          </p>
          <p className="line-clamp-2 text-[11px] leading-[14px] text-[#6B7280]">
            {category.description}
          </p>
        </div>
      </div>
    );
  }

  return (
    <Link
      href={category.route}
      className="flex h-[76px] items-center rounded-[10px] border border-[#E5E7EB] bg-white p-4 transition-all duration-150 hover:border-[#D6DAE1] hover:bg-[#FAFBFC] hover:shadow-[0_2px_8px_rgba(15,23,42,0.04)]"
    >
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF2FF]">
        <Icon className="h-[18px] w-[18px] text-[#4F46E5]" />
      </div>
      <div className="ml-3 flex-1">
        <p className="text-[13px] font-semibold leading-[18px] text-[#111827]">
          {category.title}
        </p>
        <p className="line-clamp-2 text-[11px] leading-[14px] text-[#6B7280]">
          {category.description}
        </p>
      </div>
      <ChevronRight className="h-4 w-4 shrink-0 text-[#9CA3AF]" />
    </Link>
  );
}
