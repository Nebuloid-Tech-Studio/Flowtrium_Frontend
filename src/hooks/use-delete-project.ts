"use client";

import { useState } from "react";
import { deleteProject } from "@/services/project.service";

export function useDeleteProject() {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove(id: string): Promise<boolean> {
    setIsDeleting(true);
    setError(null);
    try {
      await deleteProject(id);
      return true;
    } catch (err) {
      const apiErr = err as {
        message?: string;
        status?: number;
        errors?: string[];
      };
      if (apiErr?.errors && apiErr.errors.length > 0) {
        setError(apiErr.errors[0]);
      } else {
        setError(apiErr?.message || "Failed to delete project.");
      }
      return false;
    } finally {
      setIsDeleting(false);
    }
  }

  function resetError() {
    setError(null);
  }

  return { remove, isDeleting, error, resetError };
}
