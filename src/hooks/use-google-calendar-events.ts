'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useSession, signIn } from 'next-auth/react';
import {
  startOfMonth,
  endOfMonth,
  subDays,
  addDays,
} from 'date-fns';
import { CalendarEvent } from '@/types/calendar';

export function useGoogleCalendarEvents(currentDate: Date) {
  const { data: session, status } = useSession();
  const isAuthenticated = status === 'authenticated';
  const [googleEvents, setGoogleEvents] = useState<CalendarEvent[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastFetchKey = useRef<string>('');
  const abortRef = useRef<AbortController | null>(null);

  const fetchEvents = useCallback(async (date: Date, signal?: AbortSignal) => {
    const timeMin = subDays(startOfMonth(date), 7).toISOString();
    const timeMax = addDays(endOfMonth(date), 7).toISOString();

    setIsLoading(true);
    setError(null);

    try {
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
        setGoogleEvents(data.events ?? []);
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
        setIsLoading(false);
      }
    }
  }, []);

  // Auto-fetch on mount and when month changes
  useEffect(() => {
    if (!isAuthenticated) return;

    // Detect RefreshTokenError from session
    if (session?.error === 'RefreshTokenError') {
      setError('Google session expired. Please reconnect.');
      return;
    }

    const key = `${currentDate.getFullYear()}-${currentDate.getMonth()}`;
    if (key === lastFetchKey.current) return;
    lastFetchKey.current = key;

    // Cancel any in-flight request
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    fetchEvents(currentDate, controller.signal);

    return () => controller.abort();
  }, [isAuthenticated, session?.error, currentDate, fetchEvents]);

  const sync = useCallback(() => {
    if (!isAuthenticated) return;

    // If token refresh failed, re-authenticate
    if (session?.error === 'RefreshTokenError') {
      signIn('google');
      return;
    }

    // Cancel any in-flight request
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    lastFetchKey.current = ''; // force re-fetch
    fetchEvents(currentDate, controller.signal);
  }, [isAuthenticated, session?.error, currentDate, fetchEvents]);

  return { googleEvents, isLoading, error, sync, isAuthenticated };
}
