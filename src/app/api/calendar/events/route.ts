import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { google } from 'googleapis';
import { format } from 'date-fns';
import { CalendarEvent } from '@/types/calendar';

export async function GET(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.AUTH_SECRET });

  if (!token?.access_token) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const timeMin = searchParams.get('timeMin');
  const timeMax = searchParams.get('timeMax');

  if (!timeMin || !timeMax) {
    return NextResponse.json(
      { error: 'timeMin and timeMax are required' },
      { status: 400 }
    );
  }

  try {
    const oauth2Client = new google.auth.OAuth2();
    oauth2Client.setCredentials({ access_token: token.access_token });

    const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

    const response = await calendar.events.list({
      calendarId: 'primary',
      timeMin,
      timeMax,
      singleEvents: true,
      orderBy: 'startTime',
      maxResults: 250,
    });

    const events: CalendarEvent[] = (response.data.items ?? [])
      .filter((gEvent) => gEvent.start?.dateTime || gEvent.start?.date)
      .map((gEvent) => {
        const startDt = gEvent.start?.dateTime;
        const endDt = gEvent.end?.dateTime;
        const startDate = gEvent.start?.date; // all-day event

        let date: string;
        let time: string | undefined;
        let endTime: string | undefined;

        if (startDt) {
          // Timed event
          const start = new Date(startDt);
          date = format(start, 'yyyy-MM-dd');
          time = format(start, 'HH:mm');
          if (endDt) {
            endTime = format(new Date(endDt), 'HH:mm');
          }
        } else {
          // All-day event — startDate is already YYYY-MM-DD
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

    return NextResponse.json({ events });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Failed to fetch events';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
