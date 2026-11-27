"use client";

import { Plus } from "lucide-react";
import PageHeader from "@/components/navigation/PageHeader";
import Button from "@/components/ui/Button";

export default function ProjectsHeader({
  onNewProject,
}: {
  onNewProject?: () => void;
}) {
  return (
    <PageHeader
      title="Projects"
      subtitle="Plan, track and deliver all your projects in one place."
      actions={
        onNewProject ? (
          <Button className="gap-2" onClick={onNewProject}>
            <Plus className="h-4 w-4" />
            Add Project
          </Button>
        ) : null
      }
    />
  );
}
