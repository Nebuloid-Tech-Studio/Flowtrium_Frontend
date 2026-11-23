"use client";

import { ChevronDown } from "lucide-react";
import { useMemo } from "react";

// UNTESTED. Step 4: organization filter for the Super Admin Users tab.

/** The value meaning "no organization filter". Organization ids are UUIDs, so it cannot collide with one. */
export const ALL_ORGANIZATIONS = "ALL";

export interface FilterableOrganization {
  id: string;
  companyName: string;
}

/**
 * One option per organization, sorted by name. When two organizations share a name, the short id is added
 * to the label so each option can be told apart. The option value is always the full id.
 */
export function organizationOptions(organizations: FilterableOrganization[]) {
  const counts = new Map<string, number>();
  for (const org of organizations) {
    counts.set(org.companyName, (counts.get(org.companyName) ?? 0) + 1);
  }
  return [...organizations]
    .sort((a, b) => a.companyName.localeCompare(b.companyName))
    .map((org) => ({
      id: org.id,
      label: (counts.get(org.companyName) ?? 0) > 1 ? `${org.companyName} (${org.id.slice(0, 8)})` : org.companyName,
    }));
}

export default function OrganizationFilterSelect({
  organizations,
  value,
  onChange,
}: {
  organizations: FilterableOrganization[];
  value: string;
  onChange: (value: string) => void;
}) {
  const options = useMemo(() => organizationOptions(organizations), [organizations]);

  return (
    <div className="relative">
      <select
        aria-label="Organization"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-[30px] max-w-[220px] appearance-none rounded-md border border-[#D9DBEA] bg-white pl-2.5 pr-7 text-[11px] text-[#5F6799] outline-none transition-colors hover:bg-gray-50 focus:border-[#080D69]"
      >
        <option value={ALL_ORGANIZATIONS}>All Organizations</option>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-[#5F6799]" />
    </div>
  );
}
