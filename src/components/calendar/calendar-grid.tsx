'use client';

import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  format,
} from 'date-fns';
import { CalendarEvent } from '@/types/calendar';
import { DayCell } from './day-cell';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface CalendarGridProps {
  currentDate: Date;
  events: CalendarEvent[];
  onCreateEvent: (date: Date) => void;
  onEditEvent: (event: CalendarEvent) => void;
}

export function CalendarGrid({
  currentDate,
  events,
  onCreateEvent,
  onEditEvent,
}: CalendarGridProps) {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const gridStart = startOfWeek(monthStart);
  const gridEnd = endOfWeek(monthEnd);
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });

  const getEventsForDay = (date: Date) =>
    events.filter((event) => isSameDay(new Date(event.date), date));

  return (
    <div className="flex flex-1 flex-col overflow-hidden rounded-md border-t border-l">
      <div className="grid grid-cols-7">
        {DAY_NAMES.map((day) => (
          <div
            key={day}
            className="text-muted-foreground border-b border-r px-2 py-1.5 text-center text-xs font-medium"
          >
            {day}
          </div>
        ))}
      </div>
      <div className="grid flex-1 grid-cols-7">
        {days.map((day) => (
          <DayCell
            key={format(day, 'yyyy-MM-dd')}
            date={day}
            events={getEventsForDay(day)}
            isCurrentMonth={isSameMonth(day, currentDate)}
            onCreateEvent={onCreateEvent}
            onEditEvent={onEditEvent}
          />
        ))}
      </div>
    </div>
  );
}
