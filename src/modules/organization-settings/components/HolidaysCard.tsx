"use client";

import { AlertCircle, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import type { Holiday} from "../types/holiday.types";
import { HOLIDAY_TYPES } from "./HolidayFormModal";

function formatDate(value: string): string {
    return new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric"
    })
}

function typeLabel(type: string): string {
    return HOLIDAY_TYPES.find((t)=> t.value === type)?.label ?? type;
}

export default function HolidayCard9({
    holidays,
    loading,
    error,
    canManage,
    onRetry,
    onAdd,
    onEdit,
    onDelete,
}: {
    holidays: Holiday[];
    loading: boolean;
    error: string | null;
    canManage: boolean;
    onRetry: () => void;
    onAdd: () => void;
    onEdit: (holiday: Holiday)=> void;
    onDelete: (holiday: Holiday)=> void;
}) {
    return (
    <div className="flex-1 rounded-xl border border-[#E5E7EB] bg-white p-6">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-[16px] font-semibold text-[#111827]">Holidays</h3>
          <p className="text-[12px] text-[#6B7280]">
            Days your organization is closed.
          </p>
        </div>
        {canManage && (
          <button
            type="button"
            onClick={onAdd}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#030526] px-4 text-[13px] font-medium text-white hover:bg-[#0a0f3a]"
          >
            <Plus className="h-4 w-4" />
            Add Holiday
          </button>
        )}
      </div>

      {loading ? (
        <div className="animate-pulse space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-12 rounded-lg bg-gray-100" />
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-col items-center gap-2 py-12">
          <AlertCircle className="h-8 w-8 text-[#EF4444]" />
          <p className="text-sm font-medium text-[#EF4444]">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-2 inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D9DBEA] bg-white px-4 text-[13px] font-medium text-[#374151] hover:bg-gray-50"
          >
            <RefreshCw className="h-3 w-3" />
            Retry
          </button>
        </div>
      ) : holidays.length === 0 ? (
        <p className="py-12 text-center text-[13px] text-[#6B7280]">
          No holidays added yet.
        </p>
      ) : (
        <table className="w-full text-left text-[13px]">
          <thead>
            <tr className="border-b border-[#E5E7EB] text-[12px] text-[#6B7280]">
              <th className="py-2 font-medium">Holiday</th>
              <th className="py-2 font-medium">Date</th>
              <th className="py-2 font-medium">Type</th>
              {canManage && <th className="py-2 text-right font-medium">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {holidays.map((holiday) => (
              <tr key={holiday.id} className="border-b border-[#F3F4F6]">
                <td className="py-3">
                  <div className="font-medium text-[#111827]">{holiday.name}</div>
                  {holiday.description && (
                    <div className="text-[12px] text-[#6B7280]">
                      {holiday.description}
                    </div>
                  )}
                </td>
                <td className="py-3 text-[#374151]">
                  {formatDate(holiday.holidayDate)}
                </td>
                <td className="py-3">
                  <span className="rounded-full bg-[#EEF2FF] px-2.5 py-1 text-[11px] font-medium text-[#4F46E5]">
                    {typeLabel(holiday.holidayType)}
                  </span>
                </td>
                {canManage && (
                  <td className="py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit(holiday)}
                        aria-label={`Edit ${holiday.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#6B7280] hover:bg-gray-50"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(holiday)}
                        aria-label={`Delete ${holiday.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#FECACA] text-[#EF4444] hover:bg-[#FEF2F2]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
    )
}