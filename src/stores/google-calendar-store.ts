import { create } from 'zustand';
import { CalendarEvent } from '@/types/calendar';

interface GoogleCalendarState {
  events: CalendarEvent[];
  isLoading: boolean;
  error: string | null;
  setEvents: (events: CalendarEvent[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export const useGoogleCalendarStore = create<GoogleCalendarState>()((set) => ({
  events: [],
  isLoading: false,
  error: null,

  setEvents: (events) => set({ events }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  reset: () => set({ events: [], isLoading: false, error: null }),
}));
