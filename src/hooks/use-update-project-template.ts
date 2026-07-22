"use client";

import { useState } from "react";
import { updateProjectTemplate } from "@/services/project-template.service";
import type { UpdateTemplatePayload } from "@/types/project-template";

export function useUpdateProjectTemplate() {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function update(id: string, data: UpdateTemplatePayload) {
    setSaving(true);
    setError(null);
    try {
      await updateProjectTemplate(id, data);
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
        setError(apiErr?.message || "Failed to update template.");
      }
      return false;
    } finally {
      setSaving(false);
    }
  }

  return { update, saving, error, setError };
}
