'use client';

import { useState, useCallback } from 'react';
import { addMonths, subMonths, startOfToday } from 'date-fns';
import { Page } from '@/types/page';
import { CalendarEvent } from '@/types/calendar';
import { usePageStore } from '@/stores/page-store';
import { CalendarHeader } from './calendar-header';
import { CalendarGrid } from './calendar-grid';
import { EventForm } from './event-form';

interface CalendarViewProps {
  page: Page;
}

export function CalendarView({ page }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(startOfToday());
  const [formOpen, setFormOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(startOfToday());
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | undefined>();

  const addEvent = usePageStore((s) => s.addEvent);
  const updateEvent = usePageStore((s) => s.updateEvent);
  const removeEvent = usePageStore((s) => s.removeEvent);

  const events = page.calendar?.events ?? [];

  const handlePrevMonth = useCallback(
    () => setCurrentDate((d) => subMonths(d, 1)),
    []
  );
  const handleNextMonth = useCallback(
    () => setCurrentDate((d) => addMonths(d, 1)),
    []
  );
  const handleToday = useCallback(() => setCurrentDate(startOfToday()), []);

  const handleCreateEvent = useCallback((date: Date) => {
    setEditingEvent(undefined);
    setSelectedDate(date);
    setFormOpen(true);
  }, []);

  const handleEditEvent = useCallback((event: CalendarEvent) => {
    setEditingEvent(event);
    setSelectedDate(new Date(event.date));
    setFormOpen(true);
  }, []);

  const handleSave = useCallback(
    (data: Omit<CalendarEvent, 'id'>) => {
      if (editingEvent) {
        updateEvent(page.id, editingEvent.id, data);
      } else {
        addEvent(page.id, data);
      }
    },
    [editingEvent, page.id, addEvent, updateEvent]
  );

  const handleDelete = useCallback(() => {
    if (editingEvent) {
      removeEvent(page.id, editingEvent.id);
    }
  }, [editingEvent, page.id, removeEvent]);

  return (
    <div className="flex h-full flex-col py-4">
      <CalendarHeader
        currentDate={currentDate}
        onPrevMonth={handlePrevMonth}
        onNextMonth={handleNextMonth}
        onToday={handleToday}
      />
      <CalendarGrid
        currentDate={currentDate}
        events={events}
        onCreateEvent={handleCreateEvent}
        onEditEvent={handleEditEvent}
      />
      <EventForm
        key={editingEvent?.id ?? selectedDate.toISOString()}
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSave={handleSave}
        onDelete={editingEvent ? handleDelete : undefined}
        initialDate={selectedDate}
        event={editingEvent}
      />
    </div>
  );
}
