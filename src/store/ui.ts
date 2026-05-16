import { create } from 'zustand';

type CalendarView = 'week' | 'day' | 'agenda';

interface UIState {
  bookingOpen: boolean;
  bookingPrefill: { date?: string; slot?: string } | null;
  openApptId: string | null;
  calendarView: CalendarView;
  openBooking: (prefill?: { date?: string; slot?: string }) => void;
  closeBooking: () => void;
  openAppt: (id: string) => void;
  closeAppt: () => void;
  setCalendarView: (v: CalendarView) => void;
}

export const useUI = create<UIState>((set) => ({
  bookingOpen: false,
  bookingPrefill: null,
  openApptId: null,
  calendarView: 'week',
  openBooking: (prefill) => set({ bookingOpen: true, bookingPrefill: prefill ?? null }),
  closeBooking: () => set({ bookingOpen: false, bookingPrefill: null }),
  openAppt: (id) => set({ openApptId: id }),
  closeAppt: () => set({ openApptId: null }),
  setCalendarView: (v) => set({ calendarView: v }),
}));
