'use client';

import { useEffect, useCallback, useRef } from 'react';
import {
  startOfMonth,
  endOfMonth,
  subDays,
  addDays,
} from 'date-fns';
import { CalendarEvent } from '@/types/calendar';
import { useAuth } from '@/lib/auth-context';
import { isElectron } from '@/lib/env';
import { useGoogleCalendarStore } from '@/stores/google-calendar-store';

export function useGoogleCalendarEvents(currentDate: Date) {
  const { session, status, signIn } = useAuth();
  const isAuthenticated = status === 'authenticated';

  const events = useGoogleCalendarStore((s) => s.events);
  const isLoading = useGoogleCalendarStore((s) => s.isLoading);
  const error = useGoogleCalendarStore((s) => s.error);
  const setEvents = useGoogleCalendarStore((s) => s.setEvents);
  const setLoading = useGoogleCalendarStore((s) => s.setLoading);
  const setError = useGoogleCalendarStore((s) => s.setError);

  const abortRef = useRef<AbortController | null>(null);
  const lastFetchKeyRef = useRef<string>('');

  const fetchEvents = useCallback(async (date: Date, signal?: AbortSignal) => {
    const timeMin = subDays(startOfMonth(date), 7).toISOString();
    const timeMax = addDays(endOfMonth(date), 7).toISOString();

    setLoading(true);
    setError(null);

    try {
      if (isElectron()) {
        // Use IPC in Electron
        const result = await window.electronAPI!.calendar.getEvents(timeMin, timeMax);
        if (result.error) {
          throw new Error(result.error);
        }
        if (!signal?.aborted) {
          setEvents((result.events ?? []) as CalendarEvent[]);
        }
      } else {
        // Use fetch in browser
        const res = await fetch(
          `/api/calendar/events?timeMin=${encodeURIComponent(timeMin)}&timeMax=${encodeURIComponent(timeMax)}`,
          { signal }
        );

        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error ?? `HTTP ${res.status}`);
        }

        const data = await res.json();
        if (!signal?.aborted) {
          setEvents(data.events ?? []);
        }
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      const message =
        err instanceof Error ? err.message : 'Failed to fetch Google events';
      if (!signal?.aborted) {
        setError(message);
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [setEvents, setLoading, setError]);

  // Auto-fetch on mount and when month changes
  useEffect(() => {
    if (!isAuthenticated) return;

    // Detect RefreshTokenError from session
    if (session?.error === 'RefreshTokenError') {
      setError('Google session expired. Please reconnect.');
      return;
    }

    const key = `${currentDate.getFullYear()}-${currentDate.getMonth()}`;
    if (key === lastFetchKeyRef.current) return;
    lastFetchKeyRef.current = key;

    // Cancel any in-flight request
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    fetchEvents(currentDate, controller.signal);

    return () => controller.abort();
  }, [isAuthenticated, session?.error, currentDate, fetchEvents, setError]);

  const sync = useCallback(() => {
    if (!isAuthenticated) return;

    // If token refresh failed, re-authenticate
    if (session?.error === 'RefreshTokenError') {
      signIn();
      return;
    }

    // Cancel any in-flight request
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    lastFetchKeyRef.current = ''; // force re-fetch
    fetchEvents(currentDate, controller.signal);
  }, [isAuthenticated, session?.error, currentDate, fetchEvents, signIn]);

  return { googleEvents: events, isLoading, error, sync, isAuthenticated };
}
