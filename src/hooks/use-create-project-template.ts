"use client";

import { useState } from "react";
import { createProjectTemplate } from "@/services/project-template.service";
import type { CreateTemplatePayload } from "@/types/project-template";

export function useCreateProjectTemplate() {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function create(data: CreateTemplatePayload) {
    setSaving(true);
    setError(null);
    try {
      await createProjectTemplate(data);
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
        setError(apiErr?.message || "Failed to create template.");
      }
      return false;
    } finally {
      setSaving(false);
    }
  }

  return { create, saving, error, setError };
}
