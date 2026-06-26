"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProjectsPaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export default function ProjectsPagination({
  page,
  totalPages,
  onPageChange,
}: ProjectsPaginationProps) {
  if (totalPages <= 1) return null;

  const getVisiblePages = () => {
    const pages: (number | "...")[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (page > 3) pages.push("...");
      for (
        let i = Math.max(2, page - 1);
        i <= Math.min(totalPages - 1, page + 1);
        i++
      ) {
        pages.push(i);
      }
      if (page < totalPages - 2) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  };

  const visiblePages = getVisiblePages();

  return (
    <div className="flex h-12 items-center justify-center gap-1">
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        className="flex h-7 items-center gap-1 rounded-md border border-[#E5E7EB] bg-white px-2.5 text-[11px] font-medium text-[#374151] hover:bg-gray-50 disabled:opacity-40 transition-colors"
      >
        <ChevronLeft className="h-3.5 w-3.5" />
        Previous
      </button>
      <div className="flex items-center gap-1 mx-2">
        {visiblePages.map((p, i) =>
          p === "..." ? (
            <span
              key={`ellipsis-${i}`}
              className="flex h-7 w-7 items-center justify-center text-[11px] text-[#6B7280]"
            >
              ...
            </span>
          ) : (
            <button
              key={p}
              type="button"
              onClick={() => onPageChange(p)}
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-md text-[11px] font-medium transition-colors",
                p === page
                  ? "bg-[#030526] text-white"
                  : "border border-[#E5E7EB] bg-white text-[#374151] hover:bg-gray-50",
              )}
            >
              {p}
            </button>
          ),
        )}
      </div>
      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        className="flex h-7 items-center gap-1 rounded-md border border-[#E5E7EB] bg-white px-2.5 text-[11px] font-medium text-[#374151] hover:bg-gray-50 disabled:opacity-40 transition-colors"
      >
        Next
        <ChevronRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
