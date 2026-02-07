export interface CalendarData {
  events: CalendarEvent[];
}

export interface CalendarEvent {
  id: string;
  title: string;
  description: string;
  date: string; // ISO date string
  time?: string; // HH:mm
  endTime?: string;
  color: string;
  source?: 'local' | 'google'; // undefined treated as 'local'
}
