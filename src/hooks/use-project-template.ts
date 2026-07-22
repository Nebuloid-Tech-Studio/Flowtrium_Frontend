"use client";

import { useCallback, useEffect, useState } from "react";
import { getProjectTemplateById } from "@/services/project-template.service";
import type { ProjectTemplateDetail } from "@/types/project-template";

export function useProjectTemplate(id: string | null) {
  const [template, setTemplate] = useState<ProjectTemplateDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await getProjectTemplateById(id);
      if (res.data) {
        setTemplate(res.data);
      }
    } catch (err: unknown) {
      const apiErr = err as { message?: string; status?: number };
      setError(apiErr?.message || "Unable to load template.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    template,
    loading,
    error,
    refetch: fetchData,
  };
}
