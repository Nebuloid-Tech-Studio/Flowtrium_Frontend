"use client";

import { useEffect, useState, useCallback } from "react";
import { FolderKanban, GripVertical, Layers } from "lucide-react";
import { type DragEndEvent } from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import ProjectStatusHeader from "@/components/project-statuses/ProjectStatusHeader";
import ProjectStatusList from "@/components/project-statuses/ProjectStatusList";
import ProjectStatusModal from "@/components/project-statuses/ProjectStatusModal";
import { useProjectStatuses } from "@/hooks/use-project-statuses";
import { reorderProjectStatuses } from "@/services/project-status.service";
import { useAppSelector } from "@/lib/store/hooks";
import { decodeAccessToken } from "@/lib/utils";
import type { ProjectStatus } from "@/types/project-status";

const sidebarItems = [
  { label: "Project Templates", href: "/settings/projects/project-templates", active: false },
  { label: "Project Statuses", href: "/settings/projects/project-statuses", active: true },
  { label: "Approval Workflow", href: "/settings/projects/approval-workflow", active: false },
  { label: "Project Defaults", href: "/settings/projects/project-defaults", active: false },
];

export default function ProjectStatusesPage() {
  const [showModal, setShowModal] = useState(false);
  const [editStatusId, setEditStatusId] = useState<string | null>(null);

  const {
    statuses,
    setStatuses,
    loading,
    error,
    refetch,
  } = useProjectStatuses();

  const reduxRole = useAppSelector((state) => state.auth.user?.role);
  const [tokenRole, setTokenRole] = useState<string | undefined>(undefined);
  const userRole = reduxRole || tokenRole;

  useEffect(() => {
    setTokenRole(decodeAccessToken()?.role);
  }, []);

  const canEdit = userRole === "OWNER" || userRole === "ADMIN";

  const handleDragEnd = useCallback(
    async (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;

      const oldIndex = statuses.findIndex((s) => s.id === active.id);
      const newIndex = statuses.findIndex((s) => s.id === over.id);
      if (oldIndex === -1 || newIndex === -1) return;

      const reordered = arrayMove(statuses, oldIndex, newIndex);
      const updated = reordered.map((s, i) => ({ ...s, sortOrder: i + 1 }));

      setStatuses(updated);

      try {
        await reorderProjectStatuses({
          statuses: updated.map((s) => ({ id: s.id, sortOrder: s.sortOrder })),
        });
      } catch {
        setStatuses(statuses);
      }
    },
    [statuses, setStatuses],
  );

  if (error === "ACCESS_DENIED") {
    return (
      <div className="space-y-[16px]">
        <ProjectStatusHeader />
        <div className="flex h-[400px] items-center justify-center rounded-xl border border-[#E5E7EB] bg-white">
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FEF2F2]">
              <svg
                className="h-7 w-7 text-[#EF4444]"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z"
                />
              </svg>
            </div>
            <h3 className="text-[16px] font-semibold text-[#111827]">
              Access Denied
            </h3>
            <p className="max-w-sm text-[13px] text-[#6B7280]">
              You don&apos;t have permission to view project statuses.
              Contact your administrator for access.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-[16px]">
      <ProjectStatusHeader />

      <div className="flex gap-5">
        <div className="w-[240px] shrink-0">
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
            <div className="mb-3 flex items-center gap-2">
              <FolderKanban className="h-5 w-5 text-[#3B82F6]" />
              <h3 className="text-[14px] font-semibold text-[#111827]">
                Project Settings
              </h3>
            </div>
            <nav className="space-y-1">
              {sidebarItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className={`block rounded-lg px-3 py-2 text-[13px] transition-colors ${
                    item.active
                      ? "bg-[#EEF2FF] font-medium text-[#3B82F6]"
                      : "text-[#6B7280] hover:bg-[#F9FAFB] hover:text-[#374151]"
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <ProjectStatusList
            statuses={statuses}
            loading={loading}
            error={error}
            onDragEnd={handleDragEnd}
            onEdit={(status: ProjectStatus) => {
              setEditStatusId(status.id);
              setShowModal(true);
            }}
            onRetry={refetch}
            canEdit={canEdit}
          />
        </div>
      </div>

      <ProjectStatusModal
        open={showModal}
        statusId={editStatusId}
        onClose={() => {
          setShowModal(false);
          setEditStatusId(null);
        }}
        onSaved={refetch}
      />
    </div>
  );
}
