import type { ApiResponse } from "@/lib/api";
import { BASE_URL, getAuthHeaders } from "@/lib/utils";
import type {
  CreateCalendarEventRequest,
  GoogleCalendarConnectResponse,
  GoogleCalendarEvent,
  GoogleCalendarEventsResponse,
  GoogleCalendarStatus,
  GoogleCalendarsResponse,
  UpdateCalendarEventRequest,
} from "@/types/google-calendar";

export async function getGoogleCalendarStatus(): Promise<
  ApiResponse<GoogleCalendarStatus>
> {
  const res = await fetch(`${BASE_URL}/organization/google-calendar/status`, {
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<GoogleCalendarStatus> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function connectGoogleCalendar(): Promise<
  ApiResponse<GoogleCalendarConnectResponse>
> {
  const res = await fetch(
    `${BASE_URL}/organization/google-calendar/connect`,
    {
      method: "POST",
      headers: getAuthHeaders(),
    },
  );
  const json: ApiResponse<GoogleCalendarConnectResponse> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function disconnectGoogleCalendar(): Promise<ApiResponse<null>> {
  const res = await fetch(
    `${BASE_URL}/organization/google-calendar/disconnect`,
    {
      method: "POST",
      headers: getAuthHeaders(),
    },
  );
  const json: ApiResponse<null> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function getGoogleCalendars(): Promise<
  ApiResponse<GoogleCalendarsResponse>
> {
  const res = await fetch(`${BASE_URL}/organization/google-calendar/calendars`, {
    headers: getAuthHeaders(),
  });
  const json: ApiResponse<GoogleCalendarsResponse> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function getGoogleCalendarEvents(
  calendarId: string,
  timeMin?: string,
  timeMax?: string,
  maxResults?: number,
): Promise<ApiResponse<GoogleCalendarEventsResponse>> {
  const searchParams = new URLSearchParams({ calendarId });
  if (timeMin) searchParams.set("timeMin", timeMin);
  if (timeMax) searchParams.set("timeMax", timeMax);
  if (maxResults) searchParams.set("maxResults", String(maxResults));
  const url = `${BASE_URL}/organization/google-calendar/events?${searchParams.toString()}`;
  const res = await fetch(url, { headers: getAuthHeaders() });
  const json: ApiResponse<GoogleCalendarEventsResponse> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function createGoogleCalendarEvent(
  data: CreateCalendarEventRequest,
): Promise<ApiResponse<GoogleCalendarEvent>> {
  const res = await fetch(`${BASE_URL}/organization/google-calendar/events`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  const json: ApiResponse<GoogleCalendarEvent> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function updateGoogleCalendarEvent(
  eventId: string,
  data: UpdateCalendarEventRequest,
): Promise<ApiResponse<GoogleCalendarEvent>> {
  const res = await fetch(
    `${BASE_URL}/organization/google-calendar/events/${encodeURIComponent(eventId)}`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    },
  );
  const json: ApiResponse<GoogleCalendarEvent> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function deleteGoogleCalendarEvent(
  eventId: string,
  calendarId: string,
): Promise<ApiResponse<null>> {
  const searchParams = new URLSearchParams({ calendarId });
  const res = await fetch(
    `${BASE_URL}/organization/google-calendar/events/${encodeURIComponent(eventId)}?${searchParams.toString()}`,
    {
      method: "DELETE",
      headers: getAuthHeaders(),
    },
  );
  const json: ApiResponse<null> = await res.json();
  if (!res.ok) throw json;
  return json;
}
