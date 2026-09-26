"use client";

import { ChevronDown, Plus } from "lucide-react";
import PageHeader from "@/components/navigation/PageHeader";

interface ProjectTemplateHeaderProps {
  onCreateTemplate?: () => void;
  canCreate: boolean;
}

export default function ProjectTemplateHeader({
  onCreateTemplate,
  canCreate,
}: ProjectTemplateHeaderProps) {
  return (
    <PageHeader
      breadcrumbs={[
        { label: "Settings", href: "/settings" },
        { label: "Project Settings", href: "/settings/projects" },
      ]}
      title="Project Templates"
      subtitle="Create and manage templates to quickly start new projects."
      actions={
        canCreate ? (
          <button
            type="button"
            onClick={onCreateTemplate}
            className="inline-flex h-[38px] items-center gap-0 overflow-hidden rounded-lg bg-[#3B82F6] text-sm font-medium text-white transition-colors hover:bg-[#2563EB]"
          >
            <span className="inline-flex h-full items-center gap-2 px-4">
              <Plus className="h-4 w-4" />
              Create Template
            </span>
            <span className="flex h-full w-[30px] items-center justify-center border-l border-white/20">
              <ChevronDown className="h-3.5 w-3.5" />
            </span>
          </button>
        ) : null
      }
    />
  );
}
