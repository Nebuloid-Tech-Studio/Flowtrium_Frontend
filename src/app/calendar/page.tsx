"use client";

import {
  AlertCircle,
  Bell,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  ListTodo,
  Loader2,
  Plus,
  Target,
  Trash2,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  useConnectGoogleCalendar,
  useCreateGoogleCalendarEvent,
  useDeleteGoogleCalendarEvent,
  useDisconnectGoogleCalendar,
  useGoogleCalendarCalendars,
  useGoogleCalendarEvents,
  useGoogleCalendarStatus,
} from "@/hooks/use-google-calendar";
import { cn } from "@/lib/utils";
import type { GoogleCalendarEvent } from "@/types/google-calendar";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

type ViewMode = "month" | "week" | "day";

/* ── Date helpers ────────────────────────────────────── */

function startOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}
function endOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0);
}
function addMonths(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth() + n, 1);
}
function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}
function startOfWeek(d: Date) {
  const r = new Date(d);
  r.setDate(r.getDate() - r.getDay());
  r.setHours(0, 0, 0, 0);
  return r;
}
function addDays(d: Date, n: number) {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}
function formatTime(iso: string): string {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleTimeString(undefined, {
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}
function getEventDateKey(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function isAllDayEvent(ev: GoogleCalendarEvent): boolean {
  return ev.start.length === 10;
}

/* ── Month grid builder ──────────────────────────────── */

function buildMonthGrid(year: number, month: number) {
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const startDow = first.getDay();
  const totalDays = last.getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();
  const cells: { date: Date; currentMonth: boolean }[] = [];
  for (let i = startDow - 1; i >= 0; i--) {
    cells.push({
      date: new Date(year, month - 1, prevMonthDays - i),
      currentMonth: false,
    });
  }
  for (let d = 1; d <= totalDays; d++) {
    cells.push({ date: new Date(year, month, d), currentMonth: true });
  }
  const remaining = 42 - cells.length;
  for (let d = 1; d <= remaining; d++) {
    cells.push({
      date: new Date(year, month + 1, d),
      currentMonth: false,
    });
  }
  return cells;
}

/* ── Create Event Modal ──────────────────────────────── */

function CreateEventModal({
  open,
  onClose,
  calendarId,
  initialDate,
}: {
  open: boolean;
  onClose: () => void;
  calendarId: string | null;
  initialDate?: string;
}) {
  const createEvent = useCreateGoogleCalendarEvent();
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [startDate, setStartDate] = useState(
    initialDate ?? new Date().toISOString().slice(0, 10),
  );
  const [startTime, setStartTime] = useState("09:00");
  const [endDate, setEndDate] = useState(
    initialDate ?? new Date().toISOString().slice(0, 10),
  );
  const [endTime, setEndTime] = useState("10:00");
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!calendarId || !summary.trim()) return;
    setError(null);
    createEvent.mutate(
      {
        calendarId,
        summary: summary.trim(),
        description: description.trim() || undefined,
        location: location.trim() || undefined,
        start: `${startDate}T${startTime}:00`,
        end: `${endDate}T${endTime}:00`,
      },
      {
        onSuccess: () => {
          setSummary("");
          setDescription("");
          setLocation("");
          onClose();
        },
        onError: (err: unknown) => {
          const msg =
            err && typeof err === "object" && "message" in err
              ? String((err as { message: unknown }).message)
              : "Failed to create event";
          setError(msg);
        },
      },
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-lg rounded-xl border border-[#E5E7EB] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E5E7EB] px-6 py-4">
          <h3 className="text-[15px] font-semibold text-[#111827]">
            Create Event
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-[#9CA3AF] hover:bg-gray-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-4">
          <div className="space-y-3">
            <div>
              <label
                htmlFor="event-title"
                className="mb-1 block text-[12px] font-medium text-[#374151]"
              >
                Title *
              </label>
              <input
                id="event-title"
                type="text"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                required
                placeholder="Event title"
                className="h-[38px] w-full rounded-lg border border-[#D9DBEA] px-3 text-[13px] text-[#111827] outline-none focus:border-[#5665F8]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="event-start-date"
                  className="mb-1 block text-[12px] font-medium text-[#374151]"
                >
                  Start Date
                </label>
                <input
                  id="event-start-date"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="h-[38px] w-full rounded-lg border border-[#D9DBEA] px-3 text-[13px] text-[#111827] outline-none focus:border-[#5665F8]"
                />
              </div>
              <div>
                <label
                  htmlFor="event-start-time"
                  className="mb-1 block text-[12px] font-medium text-[#374151]"
                >
                  Start Time
                </label>
                <input
                  id="event-start-time"
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="h-[38px] w-full rounded-lg border border-[#D9DBEA] px-3 text-[13px] text-[#111827] outline-none focus:border-[#5665F8]"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="event-end-date"
                  className="mb-1 block text-[12px] font-medium text-[#374151]"
                >
                  End Date
                </label>
                <input
                  id="event-end-date"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="h-[38px] w-full rounded-lg border border-[#D9DBEA] px-3 text-[13px] text-[#111827] outline-none focus:border-[#5665F8]"
                />
              </div>
              <div>
                <label
                  htmlFor="event-end-time"
                  className="mb-1 block text-[12px] font-medium text-[#374151]"
                >
                  End Time
                </label>
                <input
                  id="event-end-time"
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="h-[38px] w-full rounded-lg border border-[#D9DBEA] px-3 text-[13px] text-[#111827] outline-none focus:border-[#5665F8]"
                />
              </div>
            </div>
            <div>
              <label
                htmlFor="event-description"
                className="mb-1 block text-[12px] font-medium text-[#374151]"
              >
                Description
              </label>
              <textarea
                id="event-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                placeholder="Optional description"
                className="w-full rounded-lg border border-[#D9DBEA] px-3 py-2 text-[13px] text-[#111827] outline-none focus:border-[#5665F8] resize-none"
              />
            </div>
            <div>
              <label
                htmlFor="event-location"
                className="mb-1 block text-[12px] font-medium text-[#374151]"
              >
                Location
              </label>
              <input
                id="event-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Optional location"
                className="h-[38px] w-full rounded-lg border border-[#D9DBEA] px-3 text-[13px] text-[#111827] outline-none focus:border-[#5665F8]"
              />
            </div>
          </div>
          {error && (
            <div className="mt-3 flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#EF4444]" />
              <span className="text-[12px] text-[#EF4444]">{error}</span>
            </div>
          )}
          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-[34px] items-center gap-2 rounded-lg border border-[#D9DBEA] bg-white px-4 text-[13px] font-medium text-[#5F6799] hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createEvent.isPending || !summary.trim()}
              className="inline-flex h-[34px] items-center gap-2 rounded-lg bg-[#4F46E5] px-4 text-[13px] font-medium text-white hover:bg-[#4338CA] disabled:opacity-50"
            >
              {createEvent.isPending && (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              )}
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Main Calendar Page ──────────────────────────────── */

export default function CalendarPage() {
  /* ── Auth / Connection ── */
  const { data: statusData, isLoading: statusLoading } =
    useGoogleCalendarStatus();
  const connect = useConnectGoogleCalendar();
  const disconnect = useDisconnectGoogleCalendar();
  const status = statusData?.data;
  const isConnected = status?.connected === true;

  /* ── Calendar selection ── */
  const [selectedCalendarId, setSelectedCalendarId] = useState<string | null>(
    null,
  );
  const { data: calendarsData } = useGoogleCalendarCalendars(isConnected);
  const calendars = calendarsData?.data?.calendars ?? [];

  /* ── View state ── */
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [viewMode, setViewMode] = useState<ViewMode>("month");

  /* ── Compute visible time range for query ── */
  const timeRange = useMemo(() => {
    if (viewMode === "month") {
      const mStart = startOfMonth(currentDate);
      const mEnd = endOfMonth(currentDate);
      const gridStart = startOfWeek(mStart);
      const gridEnd = addDays(startOfWeek(addDays(mEnd, 6)), 7);
      return {
        timeMin: gridStart.toISOString(),
        timeMax: gridEnd.toISOString(),
      };
    }
    if (viewMode === "week") {
      const wStart = startOfWeek(currentDate);
      const wEnd = addDays(wStart, 7);
      return {
        timeMin: wStart.toISOString(),
        timeMax: wEnd.toISOString(),
      };
    }
    const dayStart = new Date(currentDate);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(currentDate);
    dayEnd.setHours(23, 59, 59, 999);
    return {
      timeMin: dayStart.toISOString(),
      timeMax: dayEnd.toISOString(),
    };
  }, [currentDate, viewMode]);

  /* ── Events query ── */
  const {
    data: eventsData,
    isLoading: eventsLoading,
    error: eventsError,
  } = useGoogleCalendarEvents(
    selectedCalendarId,
    isConnected && !!selectedCalendarId,
    { ...timeRange, maxResults: 250 },
  );
  const events = eventsData?.data?.events ?? [];

  /* ── Mutations ── */
  const deleteEvent = useDeleteGoogleCalendarEvent();

  /* ── UI state ── */
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createModalDate, setCreateModalDate] = useState<string | undefined>();

  /* ── Event lookup by date key (month view) ── */
  const eventsByDate = useMemo(() => {
    const map: Record<string, GoogleCalendarEvent[]> = {};
    for (const ev of events) {
      const key = getEventDateKey(ev.start);
      if (!map[key]) map[key] = [];
      map[key].push(ev);
    }
    return map;
  }, [events]);

  /* ── Month grid ── */
  const monthCells = useMemo(() => {
    return buildMonthGrid(currentDate.getFullYear(), currentDate.getMonth());
  }, [currentDate]);

  /* ── Week days ── */
  const weekDays = useMemo(() => {
    const start = startOfWeek(currentDate);
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }, [currentDate]);

  /* ── Today's schedule (sidebar) ── */
  const todayEvents = useMemo(() => {
    const today = new Date();
    return events.filter((ev) => {
      const k = getEventDateKey(ev.start);
      return k === getEventDateKey(today.toISOString());
    });
  }, [events]);

  /* ── Handlers ── */
  async function handleConnect() {
    try {
      const result = await connect.mutateAsync();
      const url = result.data?.authorizationUrl;
      if (url) window.location.href = url;
    } catch {
      /* handled */
    }
  }

  function handleDisconnect() {
    disconnect.mutate();
    setSelectedCalendarId(null);
  }

  function goToToday() {
    setCurrentDate(new Date());
  }
  function prevMonth() {
    setCurrentDate((d) => addMonths(d, -1));
  }
  function nextMonth() {
    setCurrentDate((d) => addMonths(d, 1));
  }
  function prevWeek() {
    setCurrentDate((d) => addDays(d, -7));
  }
  function nextWeek() {
    setCurrentDate((d) => addDays(d, 7));
  }
  function prevDay() {
    setCurrentDate((d) => addDays(d, -1));
  }
  function nextDay() {
    setCurrentDate((d) => addDays(d, 1));
  }

  function navigatePrev() {
    if (viewMode === "month") prevMonth();
    else if (viewMode === "week") prevWeek();
    else prevDay();
  }
  function navigateNext() {
    if (viewMode === "month") nextMonth();
    else if (viewMode === "week") nextWeek();
    else nextDay();
  }

  function openCreateForDate(dateStr: string) {
    setCreateModalDate(dateStr);
    setShowCreateModal(true);
  }

  /* ── Header label ── */
  const headerLabel = useMemo(() => {
    if (viewMode === "month") {
      return `${MONTH_NAMES[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
    }
    if (viewMode === "week") {
      const s = weekDays[0];
      const e = weekDays[6];
      if (s.getMonth() === e.getMonth()) {
        return `${MONTH_NAMES[s.getMonth()]} ${s.getDate()} – ${e.getDate()}, ${s.getFullYear()}`;
      }
      return `${MONTH_NAMES[s.getMonth()].slice(0, 3)} ${s.getDate()} – ${MONTH_NAMES[e.getMonth()].slice(0, 3)} ${e.getDate()}, ${e.getFullYear()}`;
    }
    return currentDate.toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }, [currentDate, viewMode, weekDays]);

  /* ──────────────── RENDER ──────────────── */

  /* Loading state */
  if (statusLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-5 w-5 animate-spin text-[#6B7280]" />
      </div>
    );
  }

  /* Disconnected state */
  if (!isConnected) {
    return (
      <div className="space-y-4">
        <header>
          <h1 className="text-2xl font-semibold text-[#111827]">Calendar</h1>
          <p className="mt-1 text-[13px] text-[#6B7280]">
            Manage meetings, milestones, deadlines, and team schedules from one
            centralized workspace.
          </p>
        </header>
        <div className="rounded-xl border border-[#E5E7EB] bg-white px-6 py-5">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="h-2.5 w-2.5 rounded-full bg-[#9CA3AF]" />
              <span className="text-[13px] text-[#6B7280]">Not connected</span>
            </div>
            <p className="max-w-md text-[13px] text-[#6B7280]">
              Connect Google Calendar to view and manage your events from
              Flowtrium.
            </p>
            <button
              type="button"
              onClick={handleConnect}
              disabled={connect.isPending}
              className="inline-flex h-[34px] items-center gap-2 rounded-lg bg-[#4F46E5] px-4 text-[13px] font-medium text-white hover:bg-[#4338CA] disabled:opacity-50"
            >
              {connect.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ExternalLink className="h-3.5 w-3.5" />
              )}
              {connect.isPending ? "Connecting..." : "Connect Google Calendar"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ── Connected: full calendar workspace ── */
  return (
    <div className="flex h-[calc(100vh-40px)] flex-col">
      {/* Header */}
      <div className="flex items-center justify-between pb-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#111827]">Calendar</h1>
          <p className="mt-0.5 text-[13px] text-[#6B7280]">
            Manage meetings, milestones, deadlines, and team schedules from one
            centralized workspace.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {calendars.length > 0 && (
            <select
              value={selectedCalendarId ?? ""}
              onChange={(e) => setSelectedCalendarId(e.target.value || null)}
              className="h-[34px] rounded-lg border border-[#D9DBEA] bg-white px-3 text-[13px] text-[#111827] outline-none focus:border-[#5665F8]"
            >
              <option value="">Select calendar</option>
              {calendars.map((cal) => (
                <option key={cal.id} value={cal.id}>
                  {cal.summary}
                  {cal.primary ? " (primary)" : ""}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            className="flex h-[34px] w-[34px] items-center justify-center rounded-lg border border-[#D9DBEA] bg-white text-[#5F6799] hover:bg-gray-50"
            title="Notifications"
          >
            <Bell className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setCreateModalDate(undefined);
              setShowCreateModal(true);
            }}
            disabled={!selectedCalendarId}
            className="inline-flex h-[34px] items-center gap-2 rounded-lg bg-[#4F46E5] px-4 text-[13px] font-medium text-white hover:bg-[#4338CA] disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Create Event
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={navigatePrev}
            className="flex h-[30px] w-[30px] items-center justify-center rounded-lg border border-[#D9DBEA] bg-white text-[#5F6799] hover:bg-gray-50"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={navigateNext}
            className="flex h-[30px] w-[30px] items-center justify-center rounded-lg border border-[#D9DBEA] bg-white text-[#5F6799] hover:bg-gray-50"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={goToToday}
            className="ml-1 inline-flex h-[30px] items-center rounded-lg border border-[#D9DBEA] bg-white px-3 text-[12px] font-medium text-[#5F6799] hover:bg-gray-50"
          >
            Today
          </button>
          <span className="ml-2 text-[14px] font-semibold text-[#111827]">
            {headerLabel}
          </span>
        </div>
        <div className="flex items-center gap-1 rounded-lg border border-[#D9DBEA] bg-white p-0.5">
          {(["month", "week", "day"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setViewMode(mode)}
              className={cn(
                "inline-flex h-[26px] items-center rounded-md px-3 text-[12px] font-medium transition-colors",
                viewMode === mode
                  ? "bg-[#030526] text-white"
                  : "text-[#5F6799] hover:bg-gray-50",
              )}
            >
              {mode.charAt(0).toUpperCase() + mode.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Main content area */}
      <div className="flex min-h-0 flex-1 gap-4">
        {/* Calendar grid */}
        <div className="min-w-0 flex-1 rounded-xl border border-[#E5E7EB] bg-white">
          {/* Day headers */}
          <div className="grid grid-cols-7 border-b border-[#E5E7EB]">
            {DAY_NAMES.map((name) => (
              <div
                key={name}
                className="py-2 text-center text-[12px] font-semibold uppercase tracking-wide text-[#6B7280]"
              >
                {name}
              </div>
            ))}
          </div>

          {/* Loading */}
          {eventsLoading && selectedCalendarId && (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-5 w-5 animate-spin text-[#6B7280]" />
            </div>
          )}

          {/* Error */}
          {eventsError && selectedCalendarId && (
            <div className="flex items-center gap-2 px-4 py-3 text-[13px] text-[#EF4444]">
              <AlertCircle className="h-4 w-4" />
              Failed to load events.
            </div>
          )}

          {/* No calendar selected */}
          {!selectedCalendarId && !eventsLoading && (
            <div className="flex items-center justify-center py-16 text-[13px] text-[#9CA3AF]">
              Select a calendar to view events
            </div>
          )}

          {/* Month view grid */}
          {viewMode === "month" && selectedCalendarId && !eventsLoading && (
            <div className="grid grid-cols-7">
              {monthCells.map((cell, _i) => {
                const key = `${cell.date.getFullYear()}-${String(cell.date.getMonth() + 1).padStart(2, "0")}-${String(cell.date.getDate()).padStart(2, "0")}`;
                const dayEvents = eventsByDate[key] ?? [];
                const today = new Date();
                const isToday = isSameDay(cell.date, today);

                return (
                  <div
                    key={key}
                    className={cn(
                      "flex h-[110px] flex-col border-b border-r border-[#E5E7EB] p-1.5",
                      !cell.currentMonth && "bg-[#F9FAFB]",
                    )}
                  >
                    <div className="flex items-start justify-between">
                      <span
                        className={cn(
                          "inline-flex h-[22px] w-[22px] items-center justify-center rounded-full text-[12px] font-medium",
                          isToday
                            ? "bg-[#4F46E5] text-white"
                            : cell.currentMonth
                              ? "text-[#111827]"
                              : "text-[#9CA3AF]",
                        )}
                      >
                        {cell.date.getDate()}
                      </span>
                    </div>
                    <div className="mt-0.5 min-h-0 flex-1 space-y-px overflow-hidden">
                      {dayEvents.slice(0, 3).map((ev) => (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => {
                            if (
                              selectedCalendarId &&
                              confirm("Delete this event?")
                            ) {
                              deleteEvent.mutate({
                                eventId: ev.id,
                                calendarId: selectedCalendarId,
                              });
                            }
                          }}
                          className={cn(
                            "flex w-full items-center gap-1 rounded px-1 py-px text-left transition-colors hover:brightness-95",
                            isAllDayEvent(ev)
                              ? "bg-[#EEF2FF] text-[#4338CA]"
                              : "bg-[#ECFDF5] text-[#065F46]",
                          )}
                          title={`${ev.summary || "(No title)"} — Delete?`}
                        >
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
                          <span className="truncate text-[10px] font-medium leading-tight">
                            {!isAllDayEvent(ev) && `${formatTime(ev.start)} `}
                            {ev.summary || "(No title)"}
                          </span>
                        </button>
                      ))}
                      {dayEvents.length > 3 && (
                        <button
                          type="button"
                          onClick={() => openCreateForDate(key)}
                          className="text-[10px] font-medium text-[#4F46E5] hover:underline"
                        >
                          +{dayEvents.length - 3} more
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Week view */}
          {viewMode === "week" && selectedCalendarId && !eventsLoading && (
            <div className="grid grid-cols-7">
              {weekDays.map((day, _i) => {
                const key = getEventDateKey(day.toISOString());
                const dayEvents = eventsByDate[key] ?? [];
                const isToday = isSameDay(day, new Date());

                return (
                  <div
                    key={key}
                    className="flex h-[500px] flex-col border-b border-r border-[#E5E7EB]"
                  >
                    <div className="border-b border-[#E5E7EB] py-2 text-center">
                      <span className="text-[11px] font-medium uppercase text-[#6B7280]">
                        {DAY_NAMES[day.getDay()]}
                      </span>
                      <div
                        className={cn(
                          "mx-auto mt-0.5 inline-flex h-[26px] w-[26px] items-center justify-center rounded-full text-[13px] font-semibold",
                          isToday
                            ? "bg-[#4F46E5] text-white"
                            : "text-[#111827]",
                        )}
                      >
                        {day.getDate()}
                      </div>
                    </div>
                    <div className="flex-1 overflow-y-auto p-1">
                      {dayEvents.map((ev) => (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => {
                            if (
                              selectedCalendarId &&
                              confirm("Delete this event?")
                            ) {
                              deleteEvent.mutate({
                                eventId: ev.id,
                                calendarId: selectedCalendarId,
                              });
                            }
                          }}
                          className={cn(
                            "mb-1 w-full rounded-md px-2 py-1.5 text-left transition-colors hover:brightness-95",
                            isAllDayEvent(ev)
                              ? "bg-[#EEF2FF] text-[#4338CA]"
                              : "bg-[#ECFDF5] text-[#065F46]",
                          )}
                          title={`${ev.summary || "(No title)"} — Delete?`}
                        >
                          <p className="truncate text-[11px] font-medium">
                            {ev.summary || "(No title)"}
                          </p>
                          {!isAllDayEvent(ev) && (
                            <p className="text-[10px] opacity-70">
                              {formatTime(ev.start)} – {formatTime(ev.end)}
                            </p>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Day view */}
          {viewMode === "day" && selectedCalendarId && !eventsLoading && (
            <div className="p-4">
              {events.length === 0 ? (
                <div className="py-16 text-center text-[13px] text-[#9CA3AF]">
                  No events for this day
                </div>
              ) : (
                <div className="space-y-2">
                  {events.map((ev) => (
                    <div
                      key={ev.id}
                      className="flex items-start justify-between rounded-lg border border-[#E5E7EB] px-4 py-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] font-medium text-[#111827]">
                          {ev.summary || "(No title)"}
                        </p>
                        <p className="mt-0.5 text-[12px] text-[#6B7280]">
                          {isAllDayEvent(ev)
                            ? "All day"
                            : `${formatTime(ev.start)} – ${formatTime(ev.end)}`}
                        </p>
                        {ev.location && (
                          <p className="mt-0.5 text-[12px] text-[#9CA3AF]">
                            {ev.location}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (
                            selectedCalendarId &&
                            confirm("Delete this event?")
                          ) {
                            deleteEvent.mutate({
                              eventId: ev.id,
                              calendarId: selectedCalendarId,
                            });
                          }
                        }}
                        className="ml-3 shrink-0 rounded p-1 text-[#9CA3AF] transition-colors hover:bg-red-50 hover:text-[#EF4444]"
                        title="Delete event"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right sidebar */}
        <div className="flex w-[280px] shrink-0 flex-col gap-4">
          {/* Today's Schedule */}
          <div className="rounded-xl border border-[#E5E7EB] bg-white">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] px-4 py-3">
              <h3 className="text-[13px] font-semibold text-[#111827]">
                Today&apos;s Schedule
              </h3>
              {todayEvents.length > 0 && (
                <span className="text-[11px] text-[#4F46E5]">View All</span>
              )}
            </div>
            <div className="p-3">
              {todayEvents.length === 0 ? (
                <p className="py-4 text-center text-[12px] text-[#9CA3AF]">
                  No events today
                </p>
              ) : (
                <div className="space-y-2">
                  {todayEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className={cn(
                        "rounded-lg px-3 py-2",
                        isAllDayEvent(ev) ? "bg-[#EEF2FF]" : "bg-[#ECFDF5]",
                      )}
                    >
                      <p className="text-[12px] font-medium text-[#111827]">
                        {isAllDayEvent(ev)
                          ? "All day"
                          : `${formatTime(ev.start)} – ${formatTime(ev.end)}`}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#6B7280]">
                        {ev.summary || "(No title)"}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="rounded-xl border border-[#E5E7EB] bg-white">
            <div className="border-b border-[#E5E7EB] px-4 py-3">
              <h3 className="text-[13px] font-semibold text-[#111827]">
                Quick Actions
              </h3>
            </div>
            <div className="grid grid-cols-2 gap-2 p-3">
              {[
                {
                  label: "Create Event",
                  icon: Plus,
                  onClick: () => {
                    setCreateModalDate(undefined);
                    setShowCreateModal(true);
                  },
                },
                {
                  label: "Schedule Meeting",
                  icon: Clock,
                  onClick: () => {
                    setCreateModalDate(undefined);
                    setShowCreateModal(true);
                  },
                },
                {
                  label: "Add Deadline",
                  icon: Target,
                  onClick: () => {
                    setCreateModalDate(undefined);
                    setShowCreateModal(true);
                  },
                },
                {
                  label: "View Agenda",
                  icon: ListTodo,
                  onClick: () => setViewMode("day"),
                },
              ].map((action) => (
                <button
                  key={action.label}
                  type="button"
                  onClick={action.onClick}
                  disabled={!selectedCalendarId}
                  className="flex flex-col items-center gap-1.5 rounded-lg border border-[#E5E7EB] px-2 py-3 text-center transition-colors hover:bg-[#F6F7FB] disabled:opacity-50"
                >
                  <action.icon className="h-4 w-4 text-[#4F46E5]" />
                  <span className="text-[11px] font-medium text-[#374151]">
                    {action.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Disconnect */}
          <button
            type="button"
            onClick={handleDisconnect}
            disabled={disconnect.isPending}
            className="inline-flex h-[34px] items-center justify-center gap-2 rounded-lg border border-[#D9DBEA] bg-white text-[13px] font-medium text-[#5F6799] transition-colors hover:bg-gray-50 disabled:opacity-50"
          >
            {disconnect.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <X className="h-3.5 w-3.5" />
            )}
            {disconnect.isPending ? "Disconnecting..." : "Disconnect Calendar"}
          </button>
        </div>
      </div>

      {/* Create Event Modal */}
      <CreateEventModal
        open={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          setCreateModalDate(undefined);
        }}
        calendarId={selectedCalendarId}
        initialDate={createModalDate}
      />
    </div>
  );
}
