"use client";
import { Loader2, X } from "lucide-react";
import { useEffect, useState } from "react";
import type {
    Holiday,
    HolidayInput,
    HolidayType,
} from "../types/holiday.types";

export const HOLIDAY_TYPES: { value: HolidayType; label: string}[] = [
    { value: "PUBLIC", label: "Public"},
    { value: "GAZETTED", label: "Gazetted"},
    { value: "OPTIONAL", label: "Optional"},
    { value: "COMPANY", label: "Company" },
];

const INPUT =
  "h-10 w-full rounded-lg border border-[#D9DBEA] px-3 text-[14px] outline-none focus:border-[#5665F8]";
const LABEL = "mb-1 block text-[13px] font-medium text-[#374151]";

export default function HolidayFormModal({
    open,
    holiday,
    isSaving,
    onClose,
    onSave,
}: {
    open: boolean;
    holiday: Holiday | null;
    isSaving: boolean;
    onClose: () => void;
    onSave: (data: HolidayInput) => Promise<void>;
}) {
    const [name, setName] = useState("");
    const  [holidayDate, setHolidayDate] = useState("");
    const [holidayType, setHolidayType] =  useState<HolidayType>("PUBLIC");
    const [description, setDescription] = useState("");
    const [error, setError] = useState<string | null>(null);

    useEffect(()=>{
        if (!open) return;
        setName(holiday?.name ?? "");
        setHolidayDate(holiday?.holidayDate ?? "");
        setHolidayType(holiday?.holidayType ?? "PUBLIC");
        setDescription(holiday?.description ?? "");
        setError(null);
    }, [open, holiday])

    if  (!open) return null;

    async function handleSubmit(e: React.FormEvent){
        e.preventDefault
        if (!name.trim() || !holidayDate){
            setError("Name and date are required.");
            return;
        }
        setError(null);
        try{
            await onSave({
                name: name.trim(),
                holidayDate,
                holidayType,
                description: description.trim(),
            })
        }catch(err){
            const e2 = err as { message?: string; errors?: string[]};
            setError(e2?.errors?.[0] || e2?.message || "failed to save holiday.")
        }
    }
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
      <button
        type="button"
        className="absolute inset-0 h-full w-full bg-black/50 backdrop-blur-sm"
        onClick={() => !isSaving && onClose()}
        aria-label="Close modal"
      />
      <form
        onSubmit={handleSubmit}
        className="relative w-[480px] rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between px-6 pt-6">
          <h3 className="text-lg font-bold text-[#111827]">
            {holiday ? "Edit Holiday" : "Add Holiday"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#6B7280] hover:bg-gray-50 disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 px-6 py-5">
          <div>
            <label htmlFor="holiday-name" className={LABEL}>
              Holiday name
            </label>
            <input
              id="holiday-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={255}
              placeholder="e.g. Diwali"
              className={INPUT}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="holiday-date" className={LABEL}>
                Date
              </label>
              <input
                id="holiday-date"
                type="date"
                value={holidayDate}
                onChange={(e) => setHolidayDate(e.target.value)}
                className={INPUT}
              />
            </div>
            <div>
              <label htmlFor="holiday-type" className={LABEL}>
                Type
              </label>
              <select
                id="holiday-type"
                value={holidayType}
                onChange={(e) => setHolidayType(e.target.value as HolidayType)}
                className={`${INPUT} bg-white`}
              >
                {HOLIDAY_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="holiday-description" className={LABEL}>
              Description (optional)
            </label>
            <textarea
              id="holiday-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={2000}
              className="w-full resize-none rounded-lg border border-[#D9DBEA] px-3 py-2 text-[14px] outline-none focus:border-[#5665F8]"
            />
          </div>
          {error && (
            <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] font-medium text-[#DC2626]">
              {error}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 px-6 pb-6">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="inline-flex h-[38px] items-center rounded-lg border border-[#D8DCE8] bg-white px-5 text-[13px] font-medium text-[#5F6799] hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex h-[38px] items-center gap-2 rounded-lg bg-[#030526] px-5 text-[13px] font-medium text-white hover:bg-[#0a0f3a] disabled:opacity-50"
          >
            {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
            {isSaving ? "Saving..." : "Save Holiday"}
          </button>
        </div>
      </form>
    </div>
    )
}
