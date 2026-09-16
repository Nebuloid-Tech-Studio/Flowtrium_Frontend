"use client";

import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import {
  useConnectGoogleCalendar,
  useDeleteGoogleCalendarEvent,
  useDisconnectGoogleCalendar,
  useGoogleCalendarCalendars,
  useGoogleCalendarEvents,
  useGoogleCalendarStatus,
} from "@/hooks/use-google-calendar";
import { cn } from "@/lib/utils";

export default function CalendarPage() {
  const { data: statusData, isLoading: statusLoading } =
    useGoogleCalendarStatus();
  const connect = useConnectGoogleCalendar();
  const disconnect = useDisconnectGoogleCalendar();
  const status = statusData?.data;
  const isConnected = status?.connected === true;

  const [selectedCalendarId, setSelectedCalendarId] = useState<string | null>(
    null,
  );

  const { data: calendarsData, isLoading: calendarsLoading } =
    useGoogleCalendarCalendars(isConnected);
  const calendars = calendarsData?.data?.calendars ?? [];

  const {
    data: eventsData,
    isLoading: eventsLoading,
    error: eventsError,
  } = useGoogleCalendarEvents(
    selectedCalendarId,
    isConnected && !!selectedCalendarId,
  );
  const events = eventsData?.data?.events ?? [];

  const deleteEvent = useDeleteGoogleCalendarEvent();

  async function handleConnect() {
    try {
      const result = await connect.mutateAsync();
      const url = result.data?.authorizationUrl;
      if (url) window.location.href = url;
    } catch {
      // Error handled by mutation state
    }
  }

  function handleDisconnect() {
    disconnect.mutate();
    setSelectedCalendarId(null);
  }

  return (
    <div className="space-y-[16px]">
      <header className="flex h-[72px] items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#111827]">Calendar</h1>
          <p className="mt-[4px] text-[13px] text-[#6B7280]">
            View and manage your Google Calendar events.
          </p>
        </div>
      </header>

      {/* Connection status */}
      <div className="rounded-xl border border-[#E5E7EB] bg-white px-6 py-5">
        {statusLoading && (
          <div className="flex items-center gap-3">
            <Loader2 className="h-4 w-4 animate-spin text-[#6B7280]" />
            <span className="text-[13px] text-[#6B7280]">
              Checking connection...
            </span>
          </div>
        )}

        {!statusLoading && isConnected && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
              <span className="text-[13px] font-medium text-[#10B981]">
                Connected to Google Calendar
              </span>
            </div>
            <button
              type="button"
              onClick={handleDisconnect}
              disabled={disconnect.isPending}
              className={cn(
                "inline-flex h-[34px] items-center gap-2 rounded-lg border border-[#D8DCE8] bg-white px-4 text-[13px] font-medium text-[#5F6799] transition-colors hover:bg-gray-50 disabled:opacity-50",
              )}
            >
              {disconnect.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <span className="h-3.5 w-3.5">&#x2715;</span>
              )}
              {disconnect.isPending ? "Disconnecting..." : "Disconnect"}
            </button>
          </div>
        )}

        {!statusLoading && !isConnected && (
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
              className="inline-flex h-[34px] items-center gap-2 rounded-lg bg-[#4F46E5] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#4338CA] disabled:opacity-50"
            >
              {connect.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ExternalLink className="h-3.5 w-3.5" />
              )}
              {connect.isPending ? "Connecting..." : "Connect Google Calendar"}
            </button>
          </div>
        )}
      </div>

      {/* Calendar selector + events */}
      {isConnected && (
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-[#111827]">Events</h2>

            {calendars.length > 0 && (
              <select
                value={selectedCalendarId ?? ""}
                onChange={(e) => setSelectedCalendarId(e.target.value || null)}
                className="h-[34px] rounded-lg border border-[#D8DCE8] bg-white px-3 text-[13px] text-[#111827] focus:border-[#4F46E5] focus:outline-none"
              >
                <option value="">Select a calendar</option>
                {calendars.map((cal) => (
                  <option key={cal.id} value={cal.id}>
                    {cal.summary}
                    {cal.primary ? " (primary)" : ""}
                  </option>
                ))}
              </select>
            )}
          </div>

          {calendarsLoading && (
            <div className="flex items-center gap-3 py-8">
              <Loader2 className="h-4 w-4 animate-spin text-[#6B7280]" />
              <span className="text-[13px] text-[#6B7280]">
                Loading calendars...
              </span>
            </div>
          )}

          {!calendarsLoading && !selectedCalendarId && calendars.length > 0 && (
            <div className="flex items-center gap-2 py-8 text-[13px] text-[#6B7280]">
              <Calendar className="h-4 w-4" />
              Select a calendar to view events
            </div>
          )}

          {!calendarsLoading && eventsLoading && selectedCalendarId && (
            <div className="flex items-center gap-3 py-8">
              <Loader2 className="h-4 w-4 animate-spin text-[#6B7280]" />
              <span className="text-[13px] text-[#6B7280]">
                Loading events...
              </span>
            </div>
          )}

          {eventsError && selectedCalendarId && (
            <div className="flex items-start gap-3 rounded-lg bg-red-50 px-4 py-3">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#EF4444]" />
              <div>
                <p className="text-[13px] font-medium text-[#111827]">
                  Failed to load events
                </p>
                <p className="mt-1 text-[13px] text-[#6B7280]">
                  {(eventsError as { message?: string }).message ||
                    "An error occurred while fetching events."}
                </p>
              </div>
            </div>
          )}

          {!eventsLoading &&
            !eventsError &&
            selectedCalendarId &&
            events.length === 0 && (
              <div className="flex items-center gap-2 py-8 text-[13px] text-[#6B7280]">
                No events found for this calendar.
              </div>
            )}

          {!eventsLoading && !eventsError && events.length > 0 && (
            <div className="divide-y divide-[#E5E7EB]">
              {events.map((event) => (
                <div
                  key={event.id}
                  className="flex items-start justify-between py-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-medium text-[#111827]">
                      {event.summary || "(No title)"}
                    </p>
                    <p className="mt-0.5 text-[12px] text-[#6B7280]">
                      {formatEventTime(event.start)} —{" "}
                      {formatEventTime(event.end)}
                    </p>
                    {event.location && (
                      <p className="mt-0.5 text-[12px] text-[#6B7280]">
                        {event.location}
                      </p>
                    )}
                    {event.description && (
                      <p className="mt-0.5 line-clamp-2 text-[12px] text-[#9CA3AF]">
                        {event.description}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedCalendarId && confirm("Delete this event?")) {
                        deleteEvent.mutate({
                          eventId: event.id,
                          calendarId: selectedCalendarId,
                        });
                      }
                    }}
                    className="ml-3 shrink-0 rounded p-1 text-[#9CA3AF] hover:bg-red-50 hover:text-[#EF4444] transition-colors"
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
  );
}

function formatEventTime(iso: string): string {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}
