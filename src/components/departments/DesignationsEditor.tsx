"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";

/** The job titles used in a department, added one by one and removed with the cross. */
export default function DesignationsEditor({
  value,
  onChange,
}: {
  value: string[];
  onChange: (next: string[]) => void;
}) {
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);

  function add() {
    const title = draft.trim().replace(/\s+/g, " ");
    if (!title) return;
    if (title.length > 100) {
      setError("A designation must be at most 100 characters.");
      return;
    }
    if (value.some((v) => v.toLowerCase() === title.toLowerCase())) {
      setError("That designation is already in the list.");
      return;
    }
    if (value.length >= 50) {
      setError("A department can have at most 50 designations.");
      return;
    }
    onChange([...value, title]);
    setDraft("");
    setError(null);
  }

  return (
    <div>
      <label className="mb-[6px] block text-[13px] font-medium text-[#374151]">Designations</label>
      <p className="mb-2 text-[12px] text-[#6B7280]">
        Job titles people in this department can be given. A person can still have a custom title.
      </p>
      <div className="flex gap-2">
        <input
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            setError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          placeholder="e.g. Senior Designer"
          aria-label="New designation"
          className="h-[42px] flex-1 rounded-[10px] border border-[#b8bdf8] bg-white px-4 text-[13px] text-[#111827] outline-none placeholder:text-[#9CA3AF] focus:border-[#5665F8]"
        />
        <button
          type="button"
          onClick={add}
          disabled={!draft.trim()}
          className="inline-flex h-[42px] items-center gap-1 rounded-[10px] border border-[#D9DBEA] bg-white px-4 text-[13px] font-medium text-[#374151] hover:bg-gray-50 disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          Add
        </button>
      </div>
      {error && <p className="mt-1 text-[11px] text-[#EF4444]">{error}</p>}
      {value.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {value.map((title) => (
            <li
              key={title}
              className="inline-flex items-center gap-1 rounded-full bg-[#EEF2FF] py-1 pl-3 pr-1 text-[12px] font-medium text-[#4F46E5]"
            >
              {title}
              <button
                type="button"
                onClick={() => onChange(value.filter((v) => v !== title))}
                aria-label={`Remove ${title}`}
                className="rounded-full p-0.5 hover:bg-[#E0E7FF]"
              >
                <X className="h-3 w-3" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
