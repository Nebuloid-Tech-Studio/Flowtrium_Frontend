"use client";

import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import type { ReactNode } from "react";
import Card from "@/components/ui/Card";

export type TableFilter = { label: string; value: string };

export default function TableCard({
  title,
  filters,
  activeFilter,
  onFilterChange,
  search,
  onSearchChange,
  searchPlaceholder = "Search...",
  toolbar,
  columns,
  emptyText,
  total,
  page,
  perPage,
  onPageChange,
  children,
}: {
  title: string;
  filters?: readonly TableFilter[];
  activeFilter?: string;
  onFilterChange?: (value: string) => void;
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  /** Optional controls shown beside the search box. Omitted by every existing table, so their layout is unchanged. */
  toolbar?: ReactNode;
  columns: string[];
  emptyText: string;
  total: number;
  page: number;
  perPage: number;
  onPageChange: (page: number) => void;
  children: ReactNode;
}) {
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const first = total === 0 ? 0 : (page - 1) * perPage + 1;
  const last = Math.min(page * perPage, total);

  return (
    <Card className="p-0" style={{ minHeight: "520px" }}>
      <div className="flex items-center justify-between border-b border-[#D9DBEA] px-4 py-3">
        <h3 className="text-[13px] font-semibold text-[#080D69]">{title}</h3>
        {filters && filters.length > 0 && (
          <div className="flex items-center gap-1.5">
            {filters.map((f) => (
              <button
                type="button"
                key={f.value}
                onClick={() => onFilterChange?.(f.value)}
                className={`rounded-md px-2.5 py-1 text-[10px] font-medium transition-colors ${
                  activeFilter === f.value
                    ? "bg-[#030526] text-white"
                    : "text-[#5F6799] hover:bg-gray-100"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div
        className={
          toolbar
            ? "flex flex-wrap items-center gap-2 border-b border-[#D9DBEA] px-4 py-2.5"
            : "border-b border-[#D9DBEA] px-4 py-2.5"
        }
      >
        <div className={toolbar ? "relative min-w-[180px] max-w-[260px] flex-1" : "relative max-w-[260px]"}>
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5F6799]" />
          <input
            type="text"
            placeholder={searchPlaceholder}
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full rounded-md border border-[#D9DBEA] py-1.5 pl-8 pr-2.5 text-[11px] text-[#5F6799] outline-none placeholder:text-[#5F6799]/50 focus:border-[#080D69]"
          />
        </div>
        {toolbar}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-[#F5F7FF] text-left text-[10px] font-semibold text-[#5F6799]">
              {columns.map((col, i) => (
                <th key={col} className={i === 0 ? "px-4 py-2.5" : "px-3 py-2.5"}>
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {total === 0 ? (
              <tr className="h-[44px] border-b border-[#D9DBEA]/50">
                <td colSpan={columns.length} className="px-4 py-6 text-center text-[11px] text-[#5F6799]">
                  {emptyText}
                </td>
              </tr>
            ) : (
              children
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between border-t border-[#D9DBEA] px-4 py-2.5">
        <p className="text-[10px] text-[#5F6799]">
          Showing {first} to {last} of {total}
        </p>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onPageChange(Math.max(1, page - 1))}
            disabled={page <= 1}
            className="flex h-7 w-7 items-center justify-center rounded-md text-[#5F6799] transition-colors hover:bg-gray-100 disabled:opacity-40"
            aria-label="Previous page"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              type="button"
              key={p}
              onClick={() => onPageChange(p)}
              className={`flex h-7 w-7 items-center justify-center rounded-md text-[10px] font-medium transition-colors ${
                p === page ? "bg-[#030526] text-white" : "text-[#5F6799] hover:bg-gray-100"
              }`}
            >
              {p}
            </button>
          ))}
          <button
            type="button"
            onClick={() => onPageChange(Math.min(totalPages, page + 1))}
            disabled={page >= totalPages}
            className="flex h-7 w-7 items-center justify-center rounded-md text-[#5F6799] transition-colors hover:bg-gray-100 disabled:opacity-40"
            aria-label="Next page"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </Card>
  );
}

/** Clamps a 1-based page to the valid range and returns the rows for it. */
export function paginate<T>(rows: T[], page: number, perPage: number): { page: number; rows: T[] } {
  const totalPages = Math.max(1, Math.ceil(rows.length / perPage));
  const safePage = Math.min(Math.max(1, page), totalPages);
  return { page: safePage, rows: rows.slice((safePage - 1) * perPage, safePage * perPage) };
}
