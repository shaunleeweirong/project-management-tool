'use client';

import { CalendarEvent } from '@/types/calendar';

interface EventChipProps {
  event: CalendarEvent;
  onClick: (event: CalendarEvent) => void;
}

export function EventChip({ event, onClick }: EventChipProps) {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onClick(event);
      }}
      className="flex w-full items-center gap-1 rounded px-1.5 py-0.5 text-left text-[11px] leading-tight text-white transition-opacity hover:opacity-80"
      style={{ backgroundColor: event.color }}
    >
      <span className="truncate">{event.title || 'Untitled'}</span>
    </button>
  );
}
