"use client";

import { useState } from "react";
import { deleteProjectTemplate } from "@/services/project-template.service";

export function useDeleteProjectTemplate() {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove(id: string) {
    setDeleting(true);
    setError(null);
    try {
      await deleteProjectTemplate(id);
      return true;
    } catch (err: unknown) {
      const apiErr = err as { message?: string; status?: number };
      setError(apiErr?.message || "Failed to delete template.");
      return false;
    } finally {
      setDeleting(false);
    }
  }

  return { remove, deleting, error };
}
