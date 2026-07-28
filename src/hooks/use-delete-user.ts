"use client";

import { useState } from "react";
import { deleteUser } from "@/services/user.service";

export function useDeleteUser() {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove(id: number): Promise<boolean> {
    setIsDeleting(true);
    setError(null);
    try {
      await deleteUser(id);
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
        setError(apiErr?.message || "Failed to delete user.");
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
