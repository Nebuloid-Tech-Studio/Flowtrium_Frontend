"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/navigation/PageHeader";
import DeleteConfirmationModal from "@/components/shared/DeleteConfirmationModal";
import { decodeAccessToken } from "@/lib/utils";
import HolidayFormModal from "../components/HolidayFormModal";
import HolidaysCard from "../components/HolidaysCard";
import OrganizationSidebar from "../components/OrganizationSidebar";
import { useHolidays } from "../hooks/useHolidays";
import type { Holiday, HolidayInput } from "../types/holiday.types";

export default function HolidaysPage() {
  const h = useHolidays();
  const [isOwner, setIsOwner] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Holiday | null>(null);
  const [deleting, setDeleting] = useState<Holiday | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Read after mount: the token is in localStorage, which the server render can't see.
  useEffect(() => {
    setIsOwner(decodeAccessToken()?.role === "OWNER");
  }, []);

  async function handleSave(data: HolidayInput) {
    await h.save({ id: editing?.id, data });
    setFormOpen(false);
    setEditing(null);
  }

  async function handleDelete() {
    if (!deleting) return;
    try {
      await h.remove(deleting.id);
      setDeleting(null);
    } catch (err) {
      setDeleteError(
        (err as { message?: string })?.message || "Failed to delete holiday.",
      );
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[
          { label: "Settings", href: "/settings" },
          { label: "Organization Settings", href: "/settings/organization" },
        ]}
        title="Holidays"
        subtitle="Manage the holidays observed by your organization."
      />

      <div className="flex gap-4">
        <OrganizationSidebar active="holidays" />
        <HolidaysCard
          holidays={h.holidays}
          loading={h.isLoading}
          error={
            h.error
              ? (h.error as { message?: string }).message ||
                "Unable to load holidays."
              : null
          }
          canManage={isOwner}
          onRetry={() => h.refetch()}
          onAdd={() => {
            setEditing(null);
            setFormOpen(true);
          }}
          onEdit={(holiday) => {
            setEditing(holiday);
            setFormOpen(true);
          }}
          onDelete={(holiday) => {
            setDeleteError(null);
            setDeleting(holiday);
          }}
        />
      </div>

      <HolidayFormModal
        open={formOpen}
        holiday={editing}
        isSaving={h.isSaving}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSave={handleSave}
      />

      <DeleteConfirmationModal
        open={deleting !== null}
        title="Delete Holiday?"
        description={`Are you sure you want to delete "${deleting?.name}"?`}
        warningItems={["Remove this holiday from the organization calendar"]}
        confirmText="Delete Holiday"
        confirmLoadingText="Deleting..."
        isLoading={h.isRemoving}
        error={deleteError}
        onConfirm={handleDelete}
        onCancel={() => {
          if (!h.isRemoving) setDeleting(null);
        }}
        onResetError={() => setDeleteError(null)}
      />
    </div>
  );
}
