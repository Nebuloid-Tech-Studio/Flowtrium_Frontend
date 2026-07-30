"use client";

import { useCallback, useEffect } from "react";
import { useCreateProject } from "@/hooks/use-create-project";
import { useProjectCreate } from "@/hooks/use-project-create";
import { useUpdateProject } from "@/hooks/use-update-project";
import { useProjectById } from "@/hooks/use-project-by-id";
import CreateProjectError from "./CreateProjectError";
import CreateProjectForm from "./CreateProjectForm";
import CreateProjectSkeleton from "./CreateProjectSkeleton";

interface Props {
  open: boolean;
  onClose: () => void;
  onCreated?: () => void;
  editingProjectId?: string | null;
}

export default function CreateProjectModal({
  open,
  onClose,
  onCreated,
  editingProjectId,
}: Props) {
  const { data: seedData, isLoading: seedLoading, error: seedError, refetch: refetchSeed } = useProjectCreate();
  const { data: projectData, isLoading: projectLoading, error: projectError } = useProjectById(editingProjectId ?? null);
  const { create, isCreating } = useCreateProject();
  const { update, isUpdating } = useUpdateProject();

  const isEditMode = !!editingProjectId;
  const isLoading = seedLoading || (isEditMode && projectLoading);
  const error = seedError || projectError;

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    },
    [onClose],
  );

  useEffect(() => {
    if (open) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, handleKeyDown]);

  if (!open) return null;

  if (isLoading) return <CreateProjectSkeleton />;

  if (error) {
    return (
      <CreateProjectError
        error={error as { status?: number; message?: string } | null}
        onRetry={() => refetchSeed()}
      />
    );
  }

  if (!seedData) return null;

  return (
    <CreateProjectForm
      data={seedData}
      onClose={onClose}
      onCreated={onCreated}
      create={create}
      isCreating={isCreating}
      update={update}
      isUpdating={isUpdating}
      editingProjectId={editingProjectId ?? null}
      project={projectData ?? null}
    />
  );
}
