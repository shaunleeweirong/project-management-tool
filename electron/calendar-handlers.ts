import { ipcMain } from 'electron';
import { getValidAccessToken } from './auth-handlers';

interface GoogleCalendarEvent {
  id?: string;
  summary?: string;
  description?: string;
  start?: {
    dateTime?: string;
    date?: string;
  };
  end?: {
    dateTime?: string;
    date?: string;
  };
}

interface CalendarEvent {
  id: string;
  title: string;
  description: string;
  date: string;
  time?: string;
  endTime?: string;
  color: string;
  source: 'google';
}

interface GoogleCalendarResponse {
  items?: GoogleCalendarEvent[];
  error?: { message?: string };
}

function formatTime(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toTimeString().slice(0, 5); // HH:mm
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toISOString().slice(0, 10); // yyyy-MM-dd
}

export function registerCalendarHandlers() {
  ipcMain.handle(
    'calendar:get-events',
    async (_event, timeMin: string, timeMax: string) => {
      const accessToken = await getValidAccessToken();

      if (!accessToken) {
        return { events: [], error: 'Not authenticated' };
      }

      try {
        const params = new URLSearchParams({
          calendarId: 'primary',
          timeMin,
          timeMax,
          singleEvents: 'true',
          orderBy: 'startTime',
          maxResults: '250',
        });

        const response = await fetch(
          `https://www.googleapis.com/calendar/v3/calendars/primary/events?${params}`,
          {
            headers: { Authorization: `Bearer ${accessToken}` },
          }
        );

        if (!response.ok) {
          const data = (await response.json().catch(() => ({}))) as GoogleCalendarResponse;
          throw new Error(data.error?.message || `HTTP ${response.status}`);
        }

        const data = (await response.json()) as GoogleCalendarResponse;
        const items: GoogleCalendarEvent[] = data.items ?? [];

        const events: CalendarEvent[] = items
          .filter((gEvent) => gEvent.start?.dateTime || gEvent.start?.date)
          .map((gEvent) => {
            const startDt = gEvent.start?.dateTime;
            const endDt = gEvent.end?.dateTime;
            const startDate = gEvent.start?.date;

            let date: string;
            let time: string | undefined;
            let endTime: string | undefined;

            if (startDt) {
              date = formatDate(startDt);
              time = formatTime(startDt);
              if (endDt) {
                endTime = formatTime(endDt);
              }
            } else {
              date = startDate!;
            }

            return {
              id: `gcal_${gEvent.id}`,
              title: gEvent.summary ?? '(No title)',
              description: gEvent.description ?? '',
              date,
              time,
              endTime,
              color: '#4285f4',
              source: 'google' as const,
            };
          });

        return { events };
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to fetch events';
        return { events: [], error: message };
      }
    }
  );
}
