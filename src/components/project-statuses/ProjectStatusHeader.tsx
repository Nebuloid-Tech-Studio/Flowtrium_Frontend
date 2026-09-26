"use client";

import PageHeader from "@/components/navigation/PageHeader";

export default function ProjectStatusHeader() {
  return (
    <PageHeader
      breadcrumbs={[
        { label: "Settings", href: "/settings" },
        { label: "Project Settings", href: "/settings/projects" },
      ]}
      title="Project Statuses"
      subtitle="Define the stages that projects move through from start to finish."
    />
  );
}
