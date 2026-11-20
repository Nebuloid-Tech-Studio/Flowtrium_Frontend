"use client";

import { CalendarDays, Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";
import DateField from "./DatePicker";
import { type DateFilter, type DatePreset } from "./dateFilter";
import { todayInput } from "./helpers";
import { FIELD_CONTROL, FIELD_LABEL } from "./styles";

const OPTIONS: { preset: DatePreset; label: string }[] = [
  { preset: "today", label: "Today" },
  { preset: "yesterday", label: "Yesterday" },
  { preset: "day", label: "Pick a day…" },
  { preset: "range", label: "Date & time range…" },
  { preset: "all", label: "All time" },
];

/** Which calendar is open: the single-day field, or one of the two range fields. */
type Picker = "day" | "from" | "to" | null;

/**
 * The trigger's text. A custom day reads "Pick a day"; the date itself is shown in the Day field.
 * `includeTimes` is false for reports that only have totals per date, where times cannot narrow anything.
 */
export function dateFilterLabel(filter: DateFilter, includeTimes = true): string {
  switch (filter.preset) {
    case "today":
      return "Today";
    case "yesterday":
      return "Yesterday";
    case "day":
      return "Pick a day";
    case "range":
      return includeTimes ? "Date & time range" : "Date range";
    case "all":
      return "All time";
  }
}

/** The calendar that opens straight away when a preset that needs dates is chosen. */
function pickerFor(preset: DatePreset): Picker {
  if (preset === "day") return "day";
  if (preset === "range") return "from";
  return null;
}

/**
 * Date / time filter for the attendance records. Choosing "Pick a day…" or "Date & time range…" opens the
 * calendar right away. The Day and range fields open their own calendar when clicked and never open this
 * menu. The menu closes on Escape, a click outside, or Tab, and it is not inside the table, so it is never clipped.
 */
export default function DateTimeFilter({
  value,
  onChange,
  includeTimes = true,
}: {
  value: DateFilter;
  onChange: (next: DateFilter) => void;
  /** Show the Start time and End time inputs. Defaults to true (My Attendance). Team reports pass false. */
  includeTimes?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [picker, setPicker] = useState<Picker>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const selectedIndex = OPTIONS.findIndex((option) => option.preset === value.preset);
  const today = todayInput();

  useEffect(() => {
    if (!open) return;
    listRef.current?.focus();
    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  function togglePicker(name: Exclude<Picker, null>, next: boolean) {
    setPicker((current) => (next ? name : current === name ? null : current));
  }

  function applyPreset(preset: DatePreset) {
    onChange({ ...value, preset });
    setPicker(pickerFor(preset));
  }

  function openMenu() {
    setActive(selectedIndex < 0 ? 0 : selectedIndex);
    setOpen(true);
  }

  function closeMenu() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  function choose(index: number) {
    applyPreset(OPTIONS[index].preset);
    setOpen(false);
    if (!pickerFor(OPTIONS[index].preset)) triggerRef.current?.focus();
  }

  function onTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openMenu();
    }
  }

  function onListKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => (index + 1) % OPTIONS.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => (index - 1 + OPTIONS.length) % OPTIONS.length);
    } else if (event.key === "Home") {
      event.preventDefault();
      setActive(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setActive(OPTIONS.length - 1);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      choose(active);
    } else if (event.key === "Escape") {
      event.preventDefault();
      closeMenu();
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  }

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="flex min-w-0 flex-col gap-1">
        <span className="flex items-center gap-1.5 text-[12px] font-medium text-[#6B7280]">
          <CalendarDays className="h-3.5 w-3.5" />
          Date / time
        </span>
        <div ref={rootRef} className="relative">
          <button
            ref={triggerRef}
            type="button"
            aria-haspopup="listbox"
            aria-expanded={open}
            onClick={() => (open ? setOpen(false) : openMenu())}
            onKeyDown={onTriggerKeyDown}
            className="flex h-9 w-full min-w-[200px] items-center justify-between gap-3 rounded-lg border border-[#E5E7EB] bg-white px-3 text-[13px] text-[#111827] outline-none transition-colors hover:bg-gray-50 focus-visible:border-[#4F46E5]"
          >
            <span className="truncate">{dateFilterLabel(value, includeTimes)}</span>
            <ChevronDown
              className={cn("h-4 w-4 shrink-0 text-[#6B7280] transition-transform", open && "rotate-180")}
            />
          </button>

          {open && (
            <ul
              ref={listRef}
              role="listbox"
              aria-label="Date / time"
              tabIndex={-1}
              onKeyDown={onListKeyDown}
              aria-activedescendant={`date-option-${active}`}
              className="absolute left-0 top-full z-50 mt-2 w-[240px] overflow-hidden rounded-xl border border-white/10 bg-[#030526] py-1 text-white shadow-xl outline-none"
            >
              {OPTIONS.map((option, index) => {
                const selected = index === selectedIndex;
                return (
                  <li
                    key={option.preset}
                    id={`date-option-${index}`}
                    role="option"
                    aria-selected={selected}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => choose(index)}
                    className={cn(
                      "flex cursor-pointer items-center justify-between px-3 py-2 text-[13px]",
                      index === active ? "bg-white/10" : "hover:bg-white/5",
                    )}
                  >
                    <span>{option.preset === "range" && !includeTimes ? "Date range…" : option.label}</span>
                    {selected && <Check className="h-4 w-4 text-[#A5B4FC]" />}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {value.preset === "day" && (
        <DateField
          label="Day"
          value={value.day}
          max={today}
          open={picker === "day"}
          onOpenChange={(next) => togglePicker("day", next)}
          onSelect={(day) => {
            onChange({ ...value, day });
            setPicker(null);
          }}
        />
      )}

      {value.preset === "range" && (
        <>
          <DateField
            label="From"
            value={value.from}
            max={today}
            open={picker === "from"}
            onOpenChange={(next) => togglePicker("from", next)}
            onSelect={(from) => {
              onChange({ ...value, from });
              setPicker("to");
            }}
          />
          <DateField
            label="Through"
            value={value.to}
            max={today}
            open={picker === "to"}
            onOpenChange={(next) => togglePicker("to", next)}
            onSelect={(to) => {
              onChange({ ...value, to });
              setPicker(null);
            }}
          />
          {includeTimes && (
            <>
              <label className={FIELD_LABEL}>
                Start time
                <input
                  type="time"
                  value={value.startTime}
                  onChange={(event) => onChange({ ...value, startTime: event.target.value })}
                  className={FIELD_CONTROL}
                />
              </label>
              <label className={FIELD_LABEL}>
                End time
                <input
                  type="time"
                  value={value.endTime}
                  onChange={(event) => onChange({ ...value, endTime: event.target.value })}
                  className={FIELD_CONTROL}
                />
              </label>
            </>
          )}
        </>
      )}

      {value.preset !== "all" && (
        <button
          type="button"
          onClick={() => applyPreset("all")}
          className="h-9 rounded-lg border border-[#E5E7EB] bg-white px-3 text-[13px] font-medium text-[#374151] transition-colors hover:bg-gray-50"
        >
          Reset to All time
        </button>
      )}
    </div>
  );
}
