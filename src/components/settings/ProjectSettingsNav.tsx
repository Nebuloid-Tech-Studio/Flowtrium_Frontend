"use client";

import { FolderKanban } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  {
    label: "Project Templates",
    href: "/settings/projects/project-templates",
  },
  {
    label: "Project Statuses",
    href: "/settings/projects/project-statuses",
  },
  {
    label: "Approval Workflow",
    href: "/settings/projects/approval-workflow",
  },
  {
    label: "Project Defaults",
    href: "/settings/projects/project-defaults",
  },
];

export default function ProjectSettingsNav() {
  const pathname = usePathname();

  return (
    <div className="w-[240px] shrink-0">
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
        <div className="mb-3 flex items-center gap-2">
          <FolderKanban className="h-5 w-5 text-[#3B82F6]" />
          <h3 className="text-[14px] font-semibold text-[#111827]">
            Project Settings
          </h3>
        </div>
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`block rounded-lg px-3 py-2 text-[13px] transition-colors ${
                  isActive
                    ? "bg-[#EEF2FF] font-medium text-[#3B82F6]"
                    : "text-[#6B7280] hover:bg-[#F9FAFB] hover:text-[#374151]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
