"use client";

import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";
import { dateInput, formatDay, todayInput } from "./helpers";
import { FIELD_LABEL } from "./styles";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** Local midnight for a YYYY-MM-DD value. */
function parseDay(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function shiftDay(value: string, days: number): string {
  const date = parseDay(value);
  date.setDate(date.getDate() + days);
  return dateInput(date);
}

/** Same day number in another month, clamped to that month's length. */
function shiftMonth(value: string, months: number): string {
  const date = parseDay(value);
  const day = date.getDate();
  date.setDate(1);
  date.setMonth(date.getMonth() + months);
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  date.setDate(Math.min(day, lastDay));
  return dateInput(date);
}

function monthKey(value: string): string {
  return value.slice(0, 7);
}

/** Six Monday-first weeks covering the month that contains `value`. */
function monthGrid(value: string): string[] {
  const parsed = parseDay(value);
  const first = new Date(parsed.getFullYear(), parsed.getMonth(), 1);
  const offset = (first.getDay() + 6) % 7;
  return Array.from({ length: 42 }, (_, index) =>
    dateInput(new Date(first.getFullYear(), first.getMonth(), 1 - offset + index)),
  );
}

function monthTitle(value: string): string {
  return parseDay(value).toLocaleDateString(undefined, { month: "long", year: "numeric" });
}

function dayTitle(value: string): string {
  return parseDay(value).toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * A month calendar. The focused day is the only tab stop. Arrow keys move the focus, PageUp and PageDown
 * change month, Enter or Space picks the focused day, and Escape closes the calendar. Days after `max` cannot
 * be picked.
 */
function CalendarGrid({
  value,
  max,
  onSelect,
  onEscape,
}: {
  value: string;
  max: string;
  onSelect: (day: string) => void;
  onEscape: () => void;
}) {
  const initial = value || max;
  const [focused, setFocused] = useState(initial);
  const [view, setView] = useState(initial);
  const gridRef = useRef<HTMLDivElement>(null);
  const days = useMemo(() => monthGrid(view), [view]);
  const today = todayInput();
  const nextMonthStart = shiftMonth(view, 1).slice(0, 8) + "01";

  useEffect(() => {
    gridRef.current?.querySelector<HTMLButtonElement>('button[data-focused="true"]')?.focus();
  }, [focused]);

  function moveTo(next: string) {
    if (next > max) return;
    setFocused(next);
    if (monthKey(next) !== monthKey(view)) setView(next);
  }

  function pick(day: string) {
    if (day > max) return;
    onSelect(day);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const steps: Record<string, string> = {
      ArrowLeft: shiftDay(focused, -1),
      ArrowRight: shiftDay(focused, 1),
      ArrowUp: shiftDay(focused, -7),
      ArrowDown: shiftDay(focused, 7),
      PageUp: shiftMonth(focused, -1),
      PageDown: shiftMonth(focused, 1),
    };
    if (event.key in steps) {
      event.preventDefault();
      moveTo(steps[event.key]);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      pick(focused);
    } else if (event.key === "Escape") {
      event.preventDefault();
      onEscape();
    } else if (event.key === "Tab") {
      onEscape();
    }
  }

  return (
    <div className="w-[272px] p-3 text-white">
      <div className="mb-2 flex items-center justify-between">
        <button
          type="button"
          aria-label="Previous month"
          onClick={() => moveTo(shiftMonth(focused, -1))}
          className="rounded-md p-1 text-white/70 hover:bg-white/10 hover:text-white"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="text-[13px] font-semibold" aria-live="polite">
          {monthTitle(view)}
        </span>
        <button
          type="button"
          aria-label="Next month"
          disabled={nextMonthStart > max}
          onClick={() => moveTo(shiftMonth(focused, 1))}
          className="rounded-md p-1 text-white/70 hover:bg-white/10 hover:text-white disabled:opacity-30"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="mb-1 grid grid-cols-7 text-center text-[11px] text-white/50">
        {WEEKDAYS.map((weekday) => (
          <span key={weekday}>{weekday}</span>
        ))}
      </div>

      <div
        ref={gridRef}
        role="grid"
        aria-label={monthTitle(view)}
        onKeyDown={onKeyDown}
        className="grid grid-cols-7 gap-y-1"
      >
        {days.map((day) => {
          const inMonth = monthKey(day) === monthKey(view);
          const isSelected = day === value;
          const isDisabled = day > max;
          const isFocused = day === focused;
          return (
            <button
              key={day}
              type="button"
              role="gridcell"
              data-focused={isFocused ? "true" : "false"}
              tabIndex={isFocused ? 0 : -1}
              aria-selected={isSelected}
              aria-disabled={isDisabled}
              aria-current={day === today ? "date" : undefined}
              aria-label={dayTitle(day)}
              onClick={() => {
                setFocused(day);
                pick(day);
              }}
              className={cn(
                "mx-auto flex h-8 w-8 items-center justify-center rounded-full text-[12px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#A5B4FC]",
                inMonth ? "text-white" : "text-white/35",
                isSelected && "bg-[#4F46E5] font-semibold text-white",
                !isSelected && !isDisabled && "hover:bg-white/10",
                day === today && !isSelected && "ring-1 ring-[#A5B4FC]",
                isDisabled && "cursor-not-allowed text-white/20",
              )}
            >
              {parseDay(day).getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * A date field whose calendar opens from the field itself. The parent controls `open`, so only one calendar is
 * open at a time. Choosing a day calls onSelect, and the parent decides what opens next.
 */
export default function DateField({
  label,
  value,
  open,
  onOpenChange,
  onSelect,
  max,
}: {
  label: string;
  value: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (day: string) => void;
  max: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) onOpenChange(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open, onOpenChange]);

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span className={FIELD_LABEL}>{label}</span>
      <div ref={rootRef} className="relative">
        <button
          ref={buttonRef}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={`${label}, ${formatDay(value)}. Open calendar`}
          onClick={() => onOpenChange(!open)}
          className="flex h-9 min-w-[150px] items-center justify-between gap-3 rounded-lg border border-[#E5E7EB] bg-white px-3 text-[13px] text-[#111827] outline-none transition-colors hover:bg-gray-50 focus-visible:border-[#4F46E5]"
        >
          <span>{formatDay(value)}</span>
          <CalendarDays className="h-4 w-4 shrink-0 text-[#6B7280]" />
        </button>

        {open && (
          <div
            role="dialog"
            aria-label={`Choose ${label.toLowerCase()}`}
            className="absolute left-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-white/10 bg-[#030526] shadow-xl"
          >
            <CalendarGrid
              value={value}
              max={max}
              onSelect={(day) => {
                buttonRef.current?.focus();
                onSelect(day);
              }}
              onEscape={() => {
                onOpenChange(false);
                buttonRef.current?.focus();
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
