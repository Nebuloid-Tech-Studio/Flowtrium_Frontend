"use client";

import { useState } from "react";
import { deleteTask } from "@/services/task.service";

export function useDeleteTask() {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove(taskId: string): Promise<boolean> {
    setIsDeleting(true);
    setError(null);
    try {
      await deleteTask(taskId);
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
        setError(apiErr?.message || "Failed to delete task.");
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
