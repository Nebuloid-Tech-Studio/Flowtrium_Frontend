"use client";

import ProjectVisibilityCard from "./ProjectVisibilityCard";

interface ProjectVisibilityCardsProps {
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
}

const visibilityOptions = [
  {
    value: "PRIVATE",
    title: "Private",
    description: "Only the project's members can view it",
    icon: (
      <svg
        className="h-5 w-5 text-white"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.5}
        stroke="currentColor"
        role="img"
        aria-label="Private"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z"
        />
      </svg>
    ),
  },
  {
    value: "TEAM",
    title: "Team",
    description: "Everyone in the project's department can view it",
    icon: (
      <svg
        className="h-5 w-5 text-white"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.5}
        stroke="currentColor"
        role="img"
        aria-label="Team"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z"
        />
      </svg>
    ),
  },
  {
    value: "ORGANIZATION",
    title: "Organization Wide",
    description: "Everyone in the workspace can view it",
    icon: (
      <svg
        className="h-5 w-5 text-white"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.5}
        stroke="currentColor"
        role="img"
        aria-label="Organization"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21"
        />
      </svg>
    ),
  },
];

export default function ProjectVisibilityCards({
  value,
  disabled,
  onChange,
}: ProjectVisibilityCardsProps) {
  return (
    <div className="space-y-3">
      <div>
        <h3 className="text-[14px] font-medium text-[#111827]">
          Default Project Visibility
        </h3>
        <p className="text-[12px] text-[#6B7280]">
          Choose who can view new projects by default. Pick one.
        </p>
        <p className="mt-1 text-[11px] text-[#9CA3AF]">
          Saved with each new project. For now, who can open a project still follows its team:
          the Owner, the project&apos;s manager, its members and anyone with a task in it.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {visibilityOptions.map((opt) => (
          <ProjectVisibilityCard
            key={opt.value}
            title={opt.title}
            description={opt.description}
            icon={opt.icon}
            active={value === opt.value}
            disabled={disabled}
            onChange={() => onChange(opt.value)}
          />
        ))}
      </div>
    </div>
  );
}
