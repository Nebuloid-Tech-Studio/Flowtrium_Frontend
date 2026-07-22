"use client";

import { useState } from "react";
import { updateProjectStatus } from "@/services/project-status.service";
import type { UpdateStatusPayload } from "@/types/project-status";

export function useUpdateProjectStatus() {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function update(id: string, data: UpdateStatusPayload) {
    setSaving(true);
    setError(null);
    try {
      await updateProjectStatus(id, data);
      return true;
    } catch (err: unknown) {
      const apiErr = err as {
        message?: string;
        status?: number;
        errors?: string[];
      };
      if (apiErr?.errors && apiErr.errors.length > 0) {
        setError(apiErr.errors[0]);
      } else {
        setError(apiErr?.message || "Failed to update status.");
      }
      return false;
    } finally {
      setSaving(false);
    }
  }

  return { update, saving, error, setError };
}
