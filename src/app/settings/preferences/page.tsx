"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/navigation/PageHeader";
import {
  type CalendarView,
  type StartPage,
  usePreferences,
  useSavePreferences,
} from "@/hooks/use-preferences";

const START_PAGES: { value: StartPage; label: string }[] = [
  { value: "dashboard", label: "Dashboard" },
  { value: "projects", label: "Projects" },
  { value: "tasks", label: "Tasks" },
  { value: "calendar", label: "Calendar" },
  { value: "messages", label: "Messages" },
];

const CALENDAR_VIEWS: { value: CalendarView; label: string }[] = [
  { value: "month", label: "Month" },
  { value: "week", label: "Week" },
  { value: "day", label: "Day" },
];

const selectClass =
  "h-10 w-full max-w-xs rounded-lg border border-[#D9DBEA] bg-white px-3 text-[13px] text-[#111827] outline-none focus:border-[#5665F8]";

export default function PreferencesPage() {
  const { data, isLoading, error } = usePreferences();
  const save = useSavePreferences();
  const [startPage, setStartPage] = useState<StartPage>("dashboard");
  const [calendarView, setCalendarView] = useState<CalendarView>("month");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(
    null,
  );

  useEffect(() => {
    if (!data) return;
    setStartPage(data.startPage);
    setCalendarView(data.calendarView);
  }, [data]);

  const changed =
    !!data &&
    (data.startPage !== startPage || data.calendarView !== calendarView);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    save.mutate(
      { startPage, calendarView },
      {
        onSuccess: () => setMessage({ ok: true, text: "Preferences saved." }),
        onError: (err) =>
          setMessage({
            ok: false,
            text: (err as { message?: string })?.message || "Could not save.",
          }),
      },
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[
          { label: "Settings", href: "/settings" },
          { label: "Preferences" },
        ]}
        title="Preferences"
        subtitle="How Flowtrium opens and shows things for you. These settings are yours only."
      />

      <form
        onSubmit={handleSave}
        className="space-y-6 rounded-xl border border-[#E5E7EB] bg-white p-6"
      >
        {isLoading ? (
          <p className="text-[13px] text-[#9CA3AF]">Loading...</p>
        ) : error ? (
          <p className="text-[13px] text-[#DC2626]">
            Your preferences could not be loaded.
          </p>
        ) : (
          <>
            <div>
              <label
                htmlFor="start-page"
                className="mb-1 block text-[13px] font-medium text-[#111827]"
              >
                Start page
              </label>
              <p className="mb-2 text-[12px] text-[#6B7280]">
                The page you land on after signing in.
              </p>
              <select
                id="start-page"
                value={startPage}
                onChange={(e) => setStartPage(e.target.value as StartPage)}
                className={selectClass}
              >
                {START_PAGES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="calendar-view"
                className="mb-1 block text-[13px] font-medium text-[#111827]"
              >
                Calendar view
              </label>
              <p className="mb-2 text-[12px] text-[#6B7280]">
                How the Calendar opens.
              </p>
              <select
                id="calendar-view"
                value={calendarView}
                onChange={(e) =>
                  setCalendarView(e.target.value as CalendarView)
                }
                className={selectClass}
              >
                {CALENDAR_VIEWS.map((v) => (
                  <option key={v.value} value={v.value}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={!changed || save.isPending}
                className="inline-flex h-10 items-center rounded-lg bg-[#030526] px-5 text-[13px] font-medium text-white hover:bg-[#0a0f3a] disabled:opacity-50"
              >
                {save.isPending ? "Saving..." : "Save preferences"}
              </button>
              {message && (
                <span
                  className={`text-[12px] ${message.ok ? "text-[#047857]" : "text-[#DC2626]"}`}
                >
                  {message.text}
                </span>
              )}
            </div>
          </>
        )}
      </form>
    </div>
  );
}
