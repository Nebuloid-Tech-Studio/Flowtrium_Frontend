"use client";

import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Flag,
  ListTodo,
  Loader2,
  PartyPopper,
  Plus,
  Target,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import PageHeader from "@/components/navigation/PageHeader";
import {
  type CalendarItem,
  useCalendarItems,
  useCalendarPeople,
} from "@/hooks/use-calendar-items";
import {
  useConnectGoogleCalendar,
  useCreateGoogleCalendarEvent,
  useDeleteGoogleCalendarEvent,
  useDisconnectGoogleCalendar,
  useGoogleCalendarCalendars,
  useGoogleCalendarEvents,
  useGoogleCalendarStatus,
} from "@/hooks/use-google-calendar";
import { usePermissions } from "@/hooks/use-permissions";
import { usePreferences } from "@/hooks/use-preferences";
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
  const [invited, setInvited] = useState<number[]>([]);
  const { data: people } = useCalendarPeople(open);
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
    // Read the times in this computer's timezone and send the exact moment, so Google
    // puts the event at the time the person picked.
    const start = new Date(`${startDate}T${startTime}`);
    const end = new Date(`${endDate}T${endTime}`);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      setError("Enter a valid start and end date and time.");
      return;
    }
    if (end <= start) {
      setError("The end must be after the start.");
      return;
    }
    setError(null);
    createEvent.mutate(
      {
        calendarId,
        summary: summary.trim(),
        description: description.trim() || undefined,
        location: location.trim() || undefined,
        start: start.toISOString(),
        end: end.toISOString(),
        attendeeUserIds: invited.length ? invited : undefined,
      },
      {
        onSuccess: () => {
          setSummary("");
          setDescription("");
          setLocation("");
          setInvited([]);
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
            <div>
              <p className="mb-1 text-[12px] font-medium text-[#374151]">
                Invite people
              </p>
              <p className="mb-2 text-[11px] text-[#6B7280]">
                Google emails them the invite and adds it to their calendars.
              </p>
              <div className="max-h-32 space-y-1 overflow-y-auto rounded-lg border border-[#D9DBEA] p-2">
                {(people ?? []).length === 0 ? (
                  <p className="text-[12px] text-[#9CA3AF]">No colleagues to invite.</p>
                ) : (
                  (people ?? []).map((p) => (
                    <label
                      key={p.id}
                      className="flex cursor-pointer items-center gap-2 text-[13px] text-[#111827]"
                    >
                      <input
                        type="checkbox"
                        checked={invited.includes(p.id)}
                        onChange={() =>
                          setInvited((list) =>
                            list.includes(p.id)
                              ? list.filter((id) => id !== p.id)
                              : [...list, p.id],
                          )
                        }
                        className="h-4 w-4 accent-[#4F46E5]"
                      />
                      {p.name}
                    </label>
                  ))
                )}
              </div>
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

function dateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const ITEM_STYLE: Record<
  CalendarItem["kind"],
  { icon: typeof Target; className: string; label: string }
> = {
  TASK: {
    icon: ListTodo,
    className: "bg-[#FFF7ED] text-[#9A3412]",
    label: "Task deadline",
  },
  MILESTONE: {
    icon: Target,
    className: "bg-[#F5F3FF] text-[#6D28D9]",
    label: "Milestone",
  },
  PROJECT: {
    icon: Flag,
    className: "bg-[#FEF2F2] text-[#B91C1C]",
    label: "Project deadline",
  },
  HOLIDAY: {
    icon: PartyPopper,
    className: "bg-[#ECFDF5] text-[#047857]",
    label: "Holiday",
  },
};

function itemHref(item: CalendarItem): string {
  return item.taskId ? `/tasks/${item.taskId}` : `/projects/${item.projectId}`;
}

// Whether the viewer may open project pages; milestones and project deadlines link there.
const ProjectAccess = createContext(true);

/** A link to the item's task or project; plain text when the viewer can't open projects. */
function ItemLink({
  item,
  className,
  title,
  children,
}: {
  item: CalendarItem;
  className: string;
  title?: string;
  children: React.ReactNode;
}) {
  const canOpenProjects = useContext(ProjectAccess);
  if (item.kind === "HOLIDAY" || (!item.taskId && !canOpenProjects)) {
    return (
      <div className={className} title={title}>
        {children}
      </div>
    );
  }
  return (
    <Link href={itemHref(item)} className={className} title={title}>
      {children}
    </Link>
  );
}

function itemTitle(item: CalendarItem): string {
  const state = item.done ? " (done)" : item.overdue ? " (overdue)" : "";
  const project = item.projectName ? ` · ${item.projectName}` : "";
  return `${ITEM_STYLE[item.kind].label}: ${item.title}${project}${state}`;
}

function ItemChip({ item, large }: { item: CalendarItem; large?: boolean }) {
  const style = ITEM_STYLE[item.kind];
  const Icon = style.icon;
  return (
    <ItemLink
      item={item}
      title={itemTitle(item)}
      className={cn(
        "flex w-full items-center gap-1 rounded text-left transition-colors hover:brightness-95",
        style.className,
        item.done && "opacity-60",
        large ? "mb-1 px-2 py-1.5" : "px-1 py-px",
      )}
    >
      <Icon className={cn("shrink-0", large ? "h-3 w-3" : "h-2.5 w-2.5")} />
      <span
        className={cn(
          "truncate font-medium leading-tight",
          large ? "text-[11px]" : "text-[10px]",
          item.done && "line-through",
        )}
      >
        {item.title}
      </span>
      {item.overdue && (
        <span className="ml-auto shrink-0 rounded bg-[#DC2626] px-1 text-[9px] font-semibold text-white">
          Late
        </span>
      )}
    </ItemLink>
  );
}

function GoogleChip({
  ev,
  large,
  onDelete,
}: {
  ev: GoogleCalendarEvent;
  large?: boolean;
  onDelete: (ev: GoogleCalendarEvent) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onDelete(ev)}
      className={cn(
        "flex w-full items-center gap-1 rounded text-left transition-colors hover:brightness-95",
        isAllDayEvent(ev)
          ? "bg-[#EEF2FF] text-[#4338CA]"
          : "bg-[#ECFDF5] text-[#065F46]",
        large ? "mb-1 flex-col items-start px-2 py-1.5" : "px-1 py-px",
      )}
      title={`${ev.summary || "(No title)"} (Google Calendar). Click to delete.`}
    >
      <span
        className={cn(
          "truncate font-medium leading-tight",
          large ? "w-full text-[11px]" : "text-[10px]",
        )}
      >
        {!large && !isAllDayEvent(ev) && `${formatTime(ev.start)} `}
        {ev.summary || "(No title)"}
      </span>
      {large && !isAllDayEvent(ev) && (
        <span className="text-[10px] opacity-70">
          {formatTime(ev.start)} – {formatTime(ev.end)}
        </span>
      )}
    </button>
  );
}

export default function CalendarPage() {
  /* ── Google connection (optional) ── */
  const { data: statusData, isLoading: statusLoading } =
    useGoogleCalendarStatus();
  const connect = useConnectGoogleCalendar();
  const disconnect = useDisconnectGoogleCalendar();
  const isConnected = statusData?.data?.connected === true;

  const [selectedCalendarId, setSelectedCalendarId] = useState<string | null>(
    null,
  );
  const { data: calendarsData } = useGoogleCalendarCalendars(isConnected);
  const calendars = calendarsData?.data?.calendars;

  // Show the primary Google calendar without asking the person to pick it.
  useEffect(() => {
    if (selectedCalendarId || !calendars || calendars.length === 0) return;
    setSelectedCalendarId(
      (calendars.find((c) => c.primary) ?? calendars[0]).id,
    );
  }, [calendars, selectedCalendarId]);

  /* ── View state (starts on the person's preferred view) ── */
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [viewMode, setViewMode] = useState<ViewMode>("month");
  const [viewTouched, setViewTouched] = useState(false);
  const { data: prefs } = usePreferences();
  const permissions = usePermissions();
  const canOpenProjects = permissions?.includes("VIEW_PROJECTS") ?? false;
  useEffect(() => {
    if (!viewTouched && prefs?.calendarView) setViewMode(prefs.calendarView);
  }, [prefs?.calendarView, viewTouched]);

  function changeView(mode: ViewMode) {
    setViewTouched(true);
    setViewMode(mode);
  }

  /* ── Visible time range ── */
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

  /* ── Flowtrium's own dates: always shown ── */
  const range = useMemo(
    () => ({
      from: dateKey(new Date(timeRange.timeMin)),
      to: dateKey(new Date(timeRange.timeMax)),
    }),
    [timeRange],
  );
  const ownItems = useCalendarItems(range.from, range.to);
  const itemsByDate = useMemo(() => {
    const map: Record<string, CalendarItem[]> = {};
    for (const item of ownItems.data ?? []) {
      if (!map[item.date]) map[item.date] = [];
      map[item.date].push(item);
    }
    return map;
  }, [ownItems.data]);

  /* ── Google events: only when connected ── */
  const {
    data: eventsData,
    isLoading: eventsLoading,
    error: eventsError,
  } = useGoogleCalendarEvents(
    selectedCalendarId,
    isConnected && !!selectedCalendarId,
    { ...timeRange, maxResults: 250 },
  );
  const events = useMemo(
    () => (isConnected ? (eventsData?.data?.events ?? []) : []),
    [isConnected, eventsData],
  );
  const eventsByDate = useMemo(() => {
    const map: Record<string, GoogleCalendarEvent[]> = {};
    for (const ev of events) {
      const key = getEventDateKey(ev.start);
      if (!map[key]) map[key] = [];
      map[key].push(ev);
    }
    return map;
  }, [events]);

  const deleteEvent = useDeleteGoogleCalendarEvent();
  function handleDeleteEvent(ev: GoogleCalendarEvent) {
    if (selectedCalendarId && confirm("Delete this Google Calendar event?")) {
      deleteEvent.mutate({ eventId: ev.id, calendarId: selectedCalendarId });
    }
  }

  /* ── UI state ── */
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createModalDate, setCreateModalDate] = useState<string | undefined>();

  const monthCells = useMemo(() => {
    return buildMonthGrid(currentDate.getFullYear(), currentDate.getMonth());
  }, [currentDate]);

  const weekDays = useMemo(() => {
    const start = startOfWeek(currentDate);
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }, [currentDate]);

  const todayKey = dateKey(new Date());
  const todayItems = itemsByDate[todayKey] ?? [];
  const todayEvents = eventsByDate[todayKey] ?? [];
  const comingUp = useMemo(
    () =>
      (ownItems.data ?? [])
        .filter((i) => !i.done && i.date > todayKey)
        .slice(0, 6),
    [ownItems.data, todayKey],
  );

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

  function navigate(step: 1 | -1) {
    if (viewMode === "month") setCurrentDate((d) => addMonths(d, step));
    else if (viewMode === "week") setCurrentDate((d) => addDays(d, 7 * step));
    else setCurrentDate((d) => addDays(d, step));
  }

  function openDay(date: Date) {
    setCurrentDate(date);
    changeView("day");
  }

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

  const canCreateEvent = isConnected && !!selectedCalendarId;
  const dayKey = dateKey(currentDate);
  const dayItems = itemsByDate[dayKey] ?? [];

  return (
    <ProjectAccess.Provider value={canOpenProjects}>
      <div className="flex min-h-[calc(100vh-84px)] flex-col">
        <div className="pb-4">
          <PageHeader
            title="Calendar"
            subtitle="Task deadlines, milestones and project deadlines, with your Google Calendar meetings when connected."
            actions={
              <div className="flex items-center gap-3">
                {isConnected && calendars && calendars.length > 0 && (
                  <select
                    value={selectedCalendarId ?? ""}
                    onChange={(e) =>
                      setSelectedCalendarId(e.target.value || null)
                    }
                    aria-label="Google calendar"
                    className="h-[34px] rounded-lg border border-[#D9DBEA] bg-white px-3 text-[13px] text-[#111827] outline-none focus:border-[#5665F8]"
                  >
                    {calendars.map((cal) => (
                      <option key={cal.id} value={cal.id}>
                        {cal.summary}
                        {cal.primary ? " (primary)" : ""}
                      </option>
                    ))}
                  </select>
                )}
                {isConnected ? (
                  <button
                    type="button"
                    onClick={() => {
                      setCreateModalDate(undefined);
                      setShowCreateModal(true);
                    }}
                    disabled={!canCreateEvent}
                    className="inline-flex h-[34px] items-center gap-2 rounded-lg bg-[#4F46E5] px-4 text-[13px] font-medium text-white hover:bg-[#4338CA] disabled:opacity-50"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Create Event
                  </button>
                ) : (
                  !statusLoading && (
                    <button
                      type="button"
                      onClick={handleConnect}
                      disabled={connect.isPending}
                      className="inline-flex h-[34px] items-center gap-2 rounded-lg border border-[#D9DBEA] bg-white px-4 text-[13px] font-medium text-[#374151] hover:bg-gray-50 disabled:opacity-50"
                    >
                      {connect.isPending ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <ExternalLink className="h-3.5 w-3.5" />
                      )}
                      {connect.isPending
                        ? "Connecting..."
                        : "Connect Google Calendar"}
                    </button>
                  )
                )}
              </div>
            }
          />
        </div>

        {/* Toolbar */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Previous"
              className="flex h-[30px] w-[30px] items-center justify-center rounded-lg border border-[#D9DBEA] bg-white text-[#5F6799] hover:bg-gray-50"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate(1)}
              aria-label="Next"
              className="flex h-[30px] w-[30px] items-center justify-center rounded-lg border border-[#D9DBEA] bg-white text-[#5F6799] hover:bg-gray-50"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setCurrentDate(new Date())}
              className="ml-1 inline-flex h-[30px] items-center rounded-lg border border-[#D9DBEA] bg-white px-3 text-[12px] font-medium text-[#5F6799] hover:bg-gray-50"
            >
              Today
            </button>
            <span className="ml-2 text-[14px] font-semibold text-[#111827]">
              {headerLabel}
            </span>
            {(ownItems.isFetching || (isConnected && eventsLoading)) && (
              <Loader2 className="h-4 w-4 animate-spin text-[#9CA3AF]" />
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#6B7280]">
              {(Object.keys(ITEM_STYLE) as CalendarItem["kind"][]).map((k) => {
                const Icon = ITEM_STYLE[k].icon;
                return (
                  <span key={k} className="inline-flex items-center gap-1">
                    <span
                      className={cn(
                        "inline-flex h-4 w-4 items-center justify-center rounded",
                        ITEM_STYLE[k].className,
                      )}
                    >
                      <Icon className="h-2.5 w-2.5" />
                    </span>
                    {ITEM_STYLE[k].label}
                  </span>
                );
              })}
              {isConnected && (
                <span className="inline-flex items-center gap-1">
                  <span className="h-3 w-3 rounded bg-[#ECFDF5] ring-1 ring-[#065F46]/30" />
                  Meeting
                </span>
              )}
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-[#D9DBEA] bg-white p-0.5">
              {(["month", "week", "day"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => changeView(mode)}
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
        </div>

        {(ownItems.error || (isConnected && eventsError)) && (
          <div className="mb-3 flex items-center gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-[13px] text-[#DC2626]">
            <AlertCircle className="h-4 w-4" />
            {ownItems.error
              ? "Deadlines and milestones could not be loaded."
              : "Google Calendar events could not be loaded."}
          </div>
        )}

        <div className="flex min-h-0 flex-1 flex-col gap-4 lg:flex-row">
          {/* Calendar grid */}
          <div className="min-w-0 flex-1 overflow-x-auto rounded-xl border border-[#E5E7EB] bg-white">
            {viewMode !== "day" && (
              <div className="grid min-w-[640px] grid-cols-7 border-b border-[#E5E7EB]">
                {DAY_NAMES.map((name) => (
                  <div
                    key={name}
                    className="py-2 text-center text-[12px] font-semibold uppercase tracking-wide text-[#6B7280]"
                  >
                    {name}
                  </div>
                ))}
              </div>
            )}

            {viewMode === "month" && (
              <div className="grid min-w-[640px] grid-cols-7">
                {monthCells.map((cell) => {
                  const key = dateKey(cell.date);
                  const dayItemsHere = itemsByDate[key] ?? [];
                  const dayEvents = eventsByDate[key] ?? [];
                  const total = dayItemsHere.length + dayEvents.length;
                  const isToday = key === todayKey;
                  return (
                    <div
                      key={key}
                      className={cn(
                        "flex h-[110px] flex-col border-b border-r border-[#E5E7EB] p-1.5",
                        !cell.currentMonth && "bg-[#F9FAFB]",
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => openDay(cell.date)}
                        aria-label={`Open ${cell.date.toDateString()}`}
                        className={cn(
                          "inline-flex h-[22px] w-[22px] items-center justify-center rounded-full text-[12px] font-medium hover:ring-1 hover:ring-[#4F46E5]",
                          isToday
                            ? "bg-[#4F46E5] text-white"
                            : cell.currentMonth
                              ? "text-[#111827]"
                              : "text-[#9CA3AF]",
                        )}
                      >
                        {cell.date.getDate()}
                      </button>
                      <div className="mt-0.5 min-h-0 flex-1 space-y-px overflow-hidden">
                        {dayItemsHere.slice(0, 3).map((item) => (
                          <ItemChip key={item.id} item={item} />
                        ))}
                        {dayEvents
                          .slice(0, Math.max(0, 3 - dayItemsHere.length))
                          .map((ev) => (
                            <GoogleChip
                              key={ev.id}
                              ev={ev}
                              onDelete={handleDeleteEvent}
                            />
                          ))}
                        {total > 3 && (
                          <button
                            type="button"
                            onClick={() => openDay(cell.date)}
                            className="text-[10px] font-medium text-[#4F46E5] hover:underline"
                          >
                            +{total - 3} more
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {viewMode === "week" && (
              <div className="grid min-w-[640px] grid-cols-7">
                {weekDays.map((day) => {
                  const key = dateKey(day);
                  const isToday = key === todayKey;
                  return (
                    <div
                      key={key}
                      className="flex h-[500px] flex-col border-b border-r border-[#E5E7EB]"
                    >
                      <button
                        type="button"
                        onClick={() => openDay(day)}
                        className="border-b border-[#E5E7EB] py-2 text-center hover:bg-gray-50"
                      >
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
                      </button>
                      <div className="flex-1 overflow-y-auto p-1">
                        {(itemsByDate[key] ?? []).map((item) => (
                          <ItemChip key={item.id} item={item} large />
                        ))}
                        {(eventsByDate[key] ?? []).map((ev) => (
                          <GoogleChip
                            key={ev.id}
                            ev={ev}
                            large
                            onDelete={handleDeleteEvent}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {viewMode === "day" && (
              <div className="p-4">
                {dayItems.length === 0 && events.length === 0 ? (
                  <div className="py-16 text-center text-[13px] text-[#9CA3AF]">
                    Nothing due and no events on this day
                  </div>
                ) : (
                  <div className="space-y-2">
                    {dayItems.map((item) => {
                      const style = ITEM_STYLE[item.kind];
                      const Icon = style.icon;
                      return (
                        <ItemLink
                          key={item.id}
                          item={item}
                          className="flex items-start gap-3 rounded-lg border border-[#E5E7EB] px-4 py-3 hover:bg-[#F9FAFB]"
                        >
                          <span
                            className={cn(
                              "mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded",
                              style.className,
                            )}
                          >
                            <Icon className="h-3.5 w-3.5" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p
                              className={cn(
                                "text-[13px] font-medium text-[#111827]",
                                item.done && "text-[#9CA3AF] line-through",
                              )}
                            >
                              {item.title}
                            </p>
                            <p className="mt-0.5 text-[12px] text-[#6B7280]">
                              {style.label}
                              {item.projectName ? ` · ${item.projectName}` : ""}
                            </p>
                          </div>
                          {item.done ? (
                            <span className="rounded-full bg-[#ECFDF5] px-2 py-0.5 text-[11px] font-medium text-[#047857]">
                              Done
                            </span>
                          ) : item.overdue ? (
                            <span className="rounded-full bg-[#FEF2F2] px-2 py-0.5 text-[11px] font-medium text-[#DC2626]">
                              Overdue
                            </span>
                          ) : null}
                        </ItemLink>
                      );
                    })}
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
                              : `${formatTime(ev.start)} – ${formatTime(ev.end)}`}{" "}
                            · Google Calendar
                          </p>
                          {ev.location && (
                            <p className="mt-0.5 text-[12px] text-[#9CA3AF]">
                              {ev.location}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteEvent(ev)}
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
          <div className="flex w-full shrink-0 flex-col gap-4 lg:w-[280px]">
            <div className="rounded-xl border border-[#E5E7EB] bg-white">
              <div className="border-b border-[#E5E7EB] px-4 py-3">
                <h3 className="text-[13px] font-semibold text-[#111827]">
                  Today
                </h3>
              </div>
              <div className="space-y-1 p-3">
                {todayItems.length === 0 && todayEvents.length === 0 ? (
                  <p className="py-4 text-center text-[12px] text-[#9CA3AF]">
                    Nothing due today
                  </p>
                ) : (
                  <>
                    {todayItems.map((item) => (
                      <ItemChip key={item.id} item={item} large />
                    ))}
                    {todayEvents.map((ev) => (
                      <GoogleChip
                        key={ev.id}
                        ev={ev}
                        large
                        onDelete={handleDeleteEvent}
                      />
                    ))}
                  </>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-[#E5E7EB] bg-white">
              <div className="border-b border-[#E5E7EB] px-4 py-3">
                <h3 className="text-[13px] font-semibold text-[#111827]">
                  Coming up
                </h3>
              </div>
              <div className="space-y-2 p-3">
                {comingUp.length === 0 ? (
                  <p className="py-4 text-center text-[12px] text-[#9CA3AF]">
                    Nothing else in this view
                  </p>
                ) : (
                  comingUp.map((item) => (
                    <ItemLink
                      key={item.id}
                      item={item}
                      className="block rounded-lg px-2 py-1.5 hover:bg-[#F9FAFB]"
                    >
                      <p className="truncate text-[12px] font-medium text-[#111827]">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-[#6B7280]">
                        {new Date(`${item.date}T00:00:00`).toLocaleDateString(
                          undefined,
                          { weekday: "short", day: "numeric", month: "short" },
                        )}{" "}
                        · {ITEM_STYLE[item.kind].label}
                      </p>
                    </ItemLink>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-xl border border-[#E5E7EB] bg-white">
              <div className="border-b border-[#E5E7EB] px-4 py-3">
                <h3 className="text-[13px] font-semibold text-[#111827]">
                  Quick Actions
                </h3>
              </div>
              <div className="grid grid-cols-2 gap-2 p-3">
                <button
                  type="button"
                  onClick={() => {
                    setCreateModalDate(undefined);
                    setShowCreateModal(true);
                  }}
                  disabled={!canCreateEvent}
                  title={
                    canCreateEvent ? undefined : "Connect Google Calendar first"
                  }
                  className="flex flex-col items-center gap-1.5 rounded-lg border border-[#E5E7EB] px-2 py-3 text-center transition-colors hover:bg-[#F6F7FB] disabled:opacity-50"
                >
                  <Clock className="h-4 w-4 text-[#4F46E5]" />
                  <span className="text-[11px] font-medium text-[#374151]">
                    Schedule Meeting
                  </span>
                </button>
                {canOpenProjects && (
                  <Link
                    href="/projects"
                    className="flex flex-col items-center gap-1.5 rounded-lg border border-[#E5E7EB] px-2 py-3 text-center transition-colors hover:bg-[#F6F7FB]"
                  >
                    <Target className="h-4 w-4 text-[#4F46E5]" />
                    <span className="text-[11px] font-medium text-[#374151]">
                      Add Milestone
                    </span>
                  </Link>
                )}
                <Link
                  href="/tasks"
                  className="flex flex-col items-center gap-1.5 rounded-lg border border-[#E5E7EB] px-2 py-3 text-center transition-colors hover:bg-[#F6F7FB]"
                >
                  <ListTodo className="h-4 w-4 text-[#4F46E5]" />
                  <span className="text-[11px] font-medium text-[#374151]">
                    Open Tasks
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => openDay(new Date())}
                  className="flex flex-col items-center gap-1.5 rounded-lg border border-[#E5E7EB] px-2 py-3 text-center transition-colors hover:bg-[#F6F7FB]"
                >
                  <Flag className="h-4 w-4 text-[#4F46E5]" />
                  <span className="text-[11px] font-medium text-[#374151]">
                    Today&apos;s Agenda
                  </span>
                </button>
              </div>
            </div>

            {isConnected ? (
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
                {disconnect.isPending
                  ? "Disconnecting..."
                  : "Disconnect Google Calendar"}
              </button>
            ) : (
              !statusLoading && (
                <p className="px-1 text-[12px] text-[#6B7280]">
                  Google Calendar is not connected. Deadlines and milestones
                  still show here; connect it to see your meetings too.
                </p>
              )
            )}
          </div>
        </div>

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
    </ProjectAccess.Provider>
  );
}
