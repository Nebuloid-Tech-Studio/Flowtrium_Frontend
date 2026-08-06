"use client";

import { AlertCircle, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

export default function TaskReviewError({
  error,
}: {
  error: { status?: number; message?: string } | null;
}) {
  const router = useRouter();

  const is404 = error?.status === 404;
  const is403 = error?.status === 403;

  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center text-center">
      <AlertCircle className="mb-4 h-12 w-12 text-[#EF4444]" />
      <h2 className="text-lg font-semibold text-[#080D69]">
        {is404 ? "Task not found" : is403 ? "Permission denied" : "Something went wrong"}
      </h2>
      <p className="mt-1 text-sm text-[#5F6799]">
        {is404
          ? "The task you're looking for doesn't exist or has been deleted."
          : is403
            ? "You don't have permission to view this task."
            : error?.message || "An unexpected error occurred."}
      </p>
      <button
        type="button"
        onClick={() => router.push("/tasks")}
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#030526] px-4 py-2 text-sm font-medium text-white hover:bg-[#1a1d30] transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Tasks
      </button>
    </div>
  );
}
