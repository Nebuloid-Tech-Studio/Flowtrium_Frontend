import {
  Building2,
  Calendar,
  CalendarHeart,
  Globe,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";

interface MenuItem {
  id: string;
  label: string;
  icon: LucideIcon;
  href: string;
  disabled?: boolean;
}

const MENU_ITEMS: MenuItem[] = [
  {
    id: "organization-information",
    label: "Organizational Information",
    icon: Building2,
    href: "/settings/organization",
  },
    {
    id: "regional-settings",
    label: "Regional Settings",
    icon: Globe,
    href: "/settings/organization/regional",
  },

  {
    id: "working-schedule",
    label: "Working Schedule",
    icon: Calendar,
    href: "/settings/organization/working-schedule",
  },
  {
    id: "holidays",
    label: "Holidays",
    icon: CalendarHeart,
    href: "/settings/organization/holidays",
  },
];

export default function OrganizationSidebar({ active }: { active?: string }) {
  return (
    <div className="h-fit w-[240px] shrink-0 rounded-xl border border-[#E5E7EB] bg-white p-3">
      <div className="mb-3 flex h-11 items-center gap-2.5 px-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF2FF]">
          <Building2
            className="h-[18px] w-[18px] text-[#4F46E5]"
            strokeWidth={1.8}
          />
        </div>
        <span className="text-[13px] font-semibold text-[#111827]">
          Organization Settings
        </span>
      </div>
      <div className="space-y-[2px]">
        {MENU_ITEMS.map((item) => {
          const isActive = active === item.id;
          const Icon = item.icon;
          const className = `flex h-11 items-center gap-3 rounded-[10px] px-3 text-[13px] transition-colors duration-150 ${
            isActive
              ? "border border-[#C7D2FE] bg-[#E8EEFF] font-semibold text-[#1E3A8A]"
              : "font-medium text-[#6B7280] hover:text-[#111827] hover:bg-gray-50"
          } ${item.disabled ? "cursor-not-allowed opacity-50" : ""}`;

          if (item.disabled) {
            return (
              <div key={item.id} className={className}>
                <Icon className="h-4 w-4" strokeWidth={1.8} />
                <span>{item.label}</span>
              </div>
            );
          }

          return (
            <Link key={item.id} href={item.href} className={className}>
              <Icon className="h-4 w-4" strokeWidth={1.8} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
