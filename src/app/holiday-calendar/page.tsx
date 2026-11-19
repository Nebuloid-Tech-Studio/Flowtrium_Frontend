"use client";

import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import WorkzenEmptyState from "@/components/attendance/workzen/WorkzenEmptyState";
import WorkzenNotice from "@/components/attendance/workzen/WorkzenNotice";
import { formatDay } from "@/components/attendance/workzen/helpers";
import PageHeader from "@/components/navigation/PageHeader";
import { useMyWorkzenHolidays } from "@/hooks/use-workzen-holiday";
import type { WorkzenHoliday } from "@/types/workzen-holiday";

const CATEGORY_LABEL: Record<string, string> = {
  PUBLIC: "Public",
  COMPANY: "Company",
  OPTIONAL: "Optional",
  NATIONAL: "National",
  STATE: "State",
  GAZETTED: "Gazetted",
  RESTRICTED: "Restricted",
};

function categoryLabel(category: string): string {
  return CATEGORY_LABEL[category] ?? category;
}

function dateInput(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function monthBounds(anchor: Date): { from: string; to: string } {
  const from = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const to = new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0);
  return { from: dateInput(from), to: dateInput(to) };
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

/** Monday-first 6-week grid covering the displayed month, padded with the adjoining days. */
function buildGrid(anchor: Date): Date[] {
  const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const firstWeekday = (first.getDay() + 6) % 7; // 0 = Monday
  const start = addDays(first, -firstWeekday);
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}

function HolidayDot({ holidays }: { holidays: WorkzenHoliday[] }) {
  if (holidays.length === 0) return null;
  return (
    <span
      className="mt-1 block h-1.5 w-1.5 rounded-full bg-[#4F46E5]"
      title={holidays.map((h) => h.name).join(", ")}
    />
  );
}

export default function HolidayCalendarPage() {
  const [anchor, setAnchor] = useState(() => new Date());
  const { from, to } = useMemo(() => monthBounds(anchor), [anchor]);
  const grid = useMemo(() => buildGrid(anchor), [anchor]);

  const monthQuery = useMyWorkzenHolidays({ from, to });

  const upcomingRange = useMemo(() => {
    const today = new Date();
    return { from: dateInput(today), to: dateInput(addDays(today, 180)) };
  }, []);
  const upcomingQuery = useMyWorkzenHolidays(upcomingRange);

  const monthHolidays = monthQuery.data?.mapped ? monthQuery.data.holidays.holidays : [];
  const byDate = useMemo(() => {
    const map = new Map<string, WorkzenHoliday[]>();
    for (const holiday of monthHolidays) {
      const list = map.get(holiday.holidayDate) ?? [];
      list.push(holiday);
      map.set(holiday.holidayDate, list);
    }
    return map;
  }, [monthHolidays]);

  const upcoming = upcomingQuery.data?.mapped ? upcomingQuery.data.holidays.holidays : [];

  const monthLabel = anchor.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const todayStr = dateInput(new Date());

  return (
    <div className="space-y-4">
      <PageHeader
        title="Holiday Calendar"
        subtitle="Public and organisation holidays from WorkZen."
      />

      {monthQuery.isLoading && (
        <div className="h-[360px] animate-pulse rounded-xl bg-gray-100" />
      )}

      {!!monthQuery.error && <WorkzenNotice error={monthQuery.error} isOwner={false} />}

      {monthQuery.data && !monthQuery.data.mapped && (
        <WorkzenEmptyState title="Your Flowtrium account is not linked to a WorkZen employee">
          WorkZen has no approved employee record for your account yet, so no
          holiday calendar is shown. An Owner must submit the employee link
          and approve it in WorkZen.
        </WorkzenEmptyState>
      )}

      {monthQuery.data && monthQuery.data.mapped && (
        <>
          <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
            <div className="flex items-center justify-between border-b border-[#F3F4F6] px-4 py-3">
              <h3 className="flex items-center gap-2 text-[14px] font-semibold text-[#111827]">
                <CalendarDays className="h-4 w-4 text-[#4F46E5]" />
                {monthLabel}
              </h3>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setAnchor((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))}
                  className="rounded-lg border border-[#E5E7EB] p-1.5 text-[#374151] hover:bg-gray-50"
                  aria-label="Previous month"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setAnchor(new Date())}
                  className="rounded-lg border border-[#E5E7EB] px-2.5 py-1.5 text-[12px] font-medium text-[#374151] hover:bg-gray-50"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => setAnchor((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))}
                  className="rounded-lg border border-[#E5E7EB] p-1.5 text-[#374151] hover:bg-gray-50"
                  aria-label="Next month"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 border-b border-[#F3F4F6] text-center text-[11px] font-medium text-[#6B7280]">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                <div key={d} className="py-2">
                  {d}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7">
              {grid.map((date) => {
                const key = dateInput(date);
                const inMonth = date.getMonth() === anchor.getMonth();
                const holidaysForDay = byDate.get(key) ?? [];
                return (
                  <div
                    key={key}
                    className={`flex h-20 flex-col items-center border-b border-r border-[#F3F4F6] px-1 py-2 last:border-r-0 ${
                      inMonth ? "bg-white" : "bg-[#F9FAFB]"
                    }`}
                  >
                    <span
                      className={`text-[12px] ${
                        key === todayStr
                          ? "flex h-5 w-5 items-center justify-center rounded-full bg-[#4F46E5] font-semibold text-white"
                          : inMonth
                            ? "text-[#111827]"
                            : "text-[#D1D5DB]"
                      }`}
                    >
                      {date.getDate()}
                    </span>
                    <HolidayDot holidays={holidaysForDay} />
                    {holidaysForDay[0] && (
                      <span className="mt-0.5 line-clamp-1 w-full text-center text-[10px] text-[#4F46E5]">
                        {holidaysForDay[0].name}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
            <div className="flex items-center justify-between border-b border-[#F3F4F6] px-4 py-3">
              <h3 className="text-[14px] font-semibold text-[#111827]">Upcoming holidays</h3>
              <span className="text-[12px] text-[#6B7280]">Next 180 days</span>
            </div>

            {upcomingQuery.isLoading && (
              <div className="h-[120px] animate-pulse bg-gray-50" />
            )}
            {!!upcomingQuery.error && (
              <div className="p-4">
                <WorkzenNotice error={upcomingQuery.error} isOwner={false} />
              </div>
            )}
            {upcomingQuery.data?.mapped && upcoming.length === 0 && (
              <p className="px-4 py-6 text-[13px] text-[#9CA3AF]">
                No holidays in the next 180 days.
              </p>
            )}
            {upcoming.length > 0 && (
              <ul className="divide-y divide-[#F3F4F6]">
                {upcoming.map((holiday) => (
                  <li
                    key={holiday.id}
                    className="flex items-center justify-between gap-3 px-4 py-2.5 text-[13px]"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-[#111827]">{holiday.name}</p>
                      {holiday.description && (
                        <p className="truncate text-[12px] text-[#6B7280]">
                          {holiday.description}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="rounded-full bg-[#EEF2FF] px-2 py-0.5 text-[11px] text-[#4F46E5]">
                        {categoryLabel(holiday.category)}
                      </span>
                      <span className="text-[#374151]">{formatDay(holiday.holidayDate)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}
