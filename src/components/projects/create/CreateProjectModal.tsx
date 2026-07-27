"use client";

import { useCallback, useEffect } from "react";
import { useCreateProject } from "@/hooks/use-create-project";
import { useProjectCreate } from "@/hooks/use-project-create";
import CreateProjectError from "./CreateProjectError";
import CreateProjectForm from "./CreateProjectForm";
import CreateProjectSkeleton from "./CreateProjectSkeleton";

interface Props {
  open: boolean;
  onClose: () => void;
  onCreated?: () => void;
}

export default function CreateProjectModal({
  open,
  onClose,
  onCreated,
}: Props) {
  const { data, isLoading, error, refetch } = useProjectCreate();
  const { create, isCreating } = useCreateProject();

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
        onRetry={() => refetch()}
      />
    );
  }

  if (!data) return null;

  return (
    <CreateProjectForm
      data={data}
      onClose={onClose}
      onCreated={onCreated}
      create={create}
      isCreating={isCreating}
    />
  );
}
