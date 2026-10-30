export interface GoogleCalendarStatus {
  connected: boolean;
  status: string | null;
}

export interface GoogleCalendarConnectResponse {
  authorizationUrl: string;
}

export interface GoogleCalendarCalendar {
  id: string;
  summary: string;
  description: string | null;
  primary: boolean;
  accessRole: string;
}

export interface GoogleCalendarsResponse {
  calendars: GoogleCalendarCalendar[];
}

export interface GoogleCalendarEvent {
  id: string;
  summary: string;
  description: string | null;
  location: string | null;
  start: string;
  end: string;
  status: string;
  htmlLink: string | null;
  recurrence: string[] | null;
}

export interface GoogleCalendarEventsResponse {
  events: GoogleCalendarEvent[];
  nextPageToken?: string;
}

export interface CreateCalendarEventRequest {
  calendarId: string;
  summary: string;
  description?: string;
  location?: string;
  start: string;
  end: string;
  recurrence?: string[];
  /** Colleagues to invite; Google emails them and adds the event to their calendars. */
  attendeeUserIds?: number[];
}

export interface UpdateCalendarEventRequest {
  calendarId: string;
  summary?: string;
  description?: string;
  location?: string;
  start?: string;
  end?: string;
  recurrence?: string[];
}
