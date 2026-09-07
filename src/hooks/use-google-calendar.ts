"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  connectGoogleCalendar,
  createGoogleCalendarEvent,
  deleteGoogleCalendarEvent,
  disconnectGoogleCalendar,
  getGoogleCalendarEvents,
  getGoogleCalendarStatus,
  getGoogleCalendars,
  updateGoogleCalendarEvent,
} from "@/services/google-calendar.service";

const GOOGLE_CALENDAR_STATUS_KEY = ["google-calendar-status"];
const GOOGLE_CALENDAR_LIST_KEY = ["google-calendar-list"];
const GOOGLE_CALENDAR_EVENTS_KEY = ["google-calendar-events"];

export function useGoogleCalendarStatus() {
  return useQuery({
    queryKey: GOOGLE_CALENDAR_STATUS_KEY,
    queryFn: getGoogleCalendarStatus,
    staleTime: 30_000,
    retry: 1,
  });
}

export function useConnectGoogleCalendar() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: connectGoogleCalendar,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: GOOGLE_CALENDAR_STATUS_KEY });
    },
  });
}

export function useDisconnectGoogleCalendar() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: disconnectGoogleCalendar,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: GOOGLE_CALENDAR_STATUS_KEY });
      qc.invalidateQueries({ queryKey: GOOGLE_CALENDAR_LIST_KEY });
      qc.invalidateQueries({ queryKey: GOOGLE_CALENDAR_EVENTS_KEY });
    },
  });
}

export function useGoogleCalendarCalendars(enabled: boolean) {
  return useQuery({
    queryKey: GOOGLE_CALENDAR_LIST_KEY,
    queryFn: getGoogleCalendars,
    enabled,
    staleTime: 60_000,
    retry: 1,
  });
}

export function useGoogleCalendarEvents(
  calendarId: string | null,
  enabled: boolean,
  options?: { timeMin?: string; timeMax?: string; maxResults?: number },
) {
  return useQuery({
    queryKey: [...GOOGLE_CALENDAR_EVENTS_KEY, calendarId, options],
    queryFn: () =>
      getGoogleCalendarEvents(
        calendarId ?? "",
        options?.timeMin,
        options?.timeMax,
        options?.maxResults,
      ),
    enabled: enabled && !!calendarId,
    staleTime: 30_000,
    retry: 1,
  });
}

export function useCreateGoogleCalendarEvent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createGoogleCalendarEvent,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: GOOGLE_CALENDAR_EVENTS_KEY });
    },
  });
}

export function useUpdateGoogleCalendarEvent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      eventId,
      data,
    }: {
      eventId: string;
      data: Parameters<typeof updateGoogleCalendarEvent>[1];
    }) => updateGoogleCalendarEvent(eventId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: GOOGLE_CALENDAR_EVENTS_KEY });
    },
  });
}

export function useDeleteGoogleCalendarEvent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      eventId,
      calendarId,
    }: {
      eventId: string;
      calendarId: string;
    }) => deleteGoogleCalendarEvent(eventId, calendarId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: GOOGLE_CALENDAR_EVENTS_KEY });
    },
  });
}
