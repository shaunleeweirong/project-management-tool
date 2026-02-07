'use client';

import { format, isToday } from 'date-fns';
import { CalendarEvent } from '@/types/calendar';
import { EventChip } from './event-chip';
import { cn } from '@/lib/utils';

interface DayCellProps {
  date: Date;
  events: CalendarEvent[];
  isCurrentMonth: boolean;
  onCreateEvent: (date: Date) => void;
  onEditEvent: (event: CalendarEvent) => void;
}

export function DayCell({
  date,
  events,
  isCurrentMonth,
  onCreateEvent,
  onEditEvent,
}: DayCellProps) {
  const today = isToday(date);

  return (
    <div
      className={cn(
        'flex min-h-[100px] flex-col border-b border-r p-1.5 transition-colors hover:bg-accent/30',
        !isCurrentMonth && 'bg-muted/30'
      )}
      onClick={() => onCreateEvent(date)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onCreateEvent(date)}
    >
      <span
        className={cn(
          'mb-1 inline-flex size-6 items-center justify-center rounded-full text-xs',
          today && 'bg-primary text-primary-foreground font-semibold',
          !isCurrentMonth && 'text-muted-foreground/60',
          isCurrentMonth && !today && 'text-foreground'
        )}
      >
        {format(date, 'd')}
      </span>
      <div className="flex flex-1 flex-col gap-0.5 overflow-hidden">
        {events.slice(0, 3).map((event) => (
          <EventChip key={event.id} event={event} onClick={onEditEvent} />
        ))}
        {events.length > 3 && (
          <span className="text-muted-foreground px-1.5 text-[10px]">
            +{events.length - 3} more
          </span>
        )}
      </div>
    </div>
  );
}
