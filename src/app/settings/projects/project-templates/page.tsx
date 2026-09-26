"use client";

import { useEffect, useState } from "react";
import ProjectTemplateHeader from "@/components/project-templates/ProjectTemplateHeader";
import ProjectTemplateTable from "@/components/project-templates/ProjectTemplateTable";
import ProjectTemplateModal from "@/components/project-templates/ProjectTemplateModal";
import ProjectSettingsNav from "@/components/settings/ProjectSettingsNav";
import { useProjectTemplates } from "@/hooks/use-project-templates";
import { useDeleteProjectTemplate } from "@/hooks/use-delete-project-template";
import { useAppSelector } from "@/lib/store/hooks";
import { decodeAccessToken } from "@/lib/utils";
import type { ProjectTemplate } from "@/types/project-template";

export default function ProjectTemplatesPage() {
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editTemplateId, setEditTemplateId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const {
    templates,
    loading,
    error,
    page,
    totalPages,
    search,
    setSearch,
    categoryFilter,
    setCategoryFilter,
    total,
    setPage,
    refetch,
  } = useProjectTemplates();

  const { remove: deleteTemplate, deleting } = useDeleteProjectTemplate();

  const reduxRole = useAppSelector((state) => state.auth.user?.role);
  const [tokenRole, setTokenRole] = useState<string | undefined>(undefined);
  const userRole = reduxRole || tokenRole;

  useEffect(() => {
    setTokenRole(decodeAccessToken()?.role);
  }, []);

  const canCreate = userRole === "OWNER" || userRole === "ADMIN";
  const canDelete = userRole === "OWNER";

  async function handleDelete() {
    if (!deleteConfirmId) return;
    const success = await deleteTemplate(deleteConfirmId);
    if (success) {
      setDeleteConfirmId(null);
      refetch();
    }
  }

  if (error === "ACCESS_DENIED") {
    return (
      <div className="space-y-[16px]">
        <ProjectTemplateHeader
          onCreateTemplate={() => {
            setModalMode("create");
            setEditTemplateId(null);
            setShowModal(true);
          }}
          canCreate={canCreate}
        />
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
              You don&apos;t have permission to view project templates. Contact
              your administrator for access.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-[16px]">
      <ProjectTemplateHeader
        onCreateTemplate={() => {
          setModalMode("create");
          setEditTemplateId(null);
          setShowModal(true);
        }}
        canCreate={canCreate}
      />

      <div className="flex gap-5">
        {/* Left Sidebar */}
        <ProjectSettingsNav />

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          <ProjectTemplateTable
            templates={templates}
            loading={loading}
            error={error}
            page={page}
            totalPages={totalPages}
            total={total}
            categoryFilter={categoryFilter}
            onCategoryChange={setCategoryFilter}
            onPageChange={setPage}
            onRetry={refetch}
            onEdit={(template: ProjectTemplate) => {
              setModalMode("edit");
              setEditTemplateId(template.id);
              setShowModal(true);
            }}
            onDelete={(template: ProjectTemplate) => {
              setDeleteConfirmId(template.id);
            }}
            canEdit={canCreate}
            canDelete={canDelete}
          />
        </div>
      </div>

      {/* Create/Edit Modal */}
      <ProjectTemplateModal
        open={showModal}
        mode={modalMode}
        templateId={editTemplateId}
        onClose={() => {
          setShowModal(false);
          setEditTemplateId(null);
        }}
        onSaved={refetch}
      />

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setDeleteConfirmId(null)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setDeleteConfirmId(null);
            }}
            role="button"
            tabIndex={0}
          />
          <div className="relative w-[400px] rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-[16px] font-semibold text-[#111827]">
              Delete Template
            </h3>
            <p className="mt-2 text-[13px] text-[#6B7280]">
              Are you sure you want to delete this template? This action cannot
              be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
                className="h-[38px] rounded-lg border border-[#E5E7EB] bg-white px-5 text-[13px] font-medium text-[#374151] hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex h-[38px] items-center gap-2 rounded-lg bg-[#EF4444] px-5 text-[13px] font-medium text-white hover:bg-[#DC2626] disabled:opacity-50 transition-colors"
              >
                {deleting && (
                  <svg
                    className="h-4 w-4 animate-spin"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                )}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
