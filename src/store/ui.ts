import { create } from 'zustand';

type CalendarView = 'week' | 'day' | 'agenda';

interface BookingPrefill {
  date?: string;
  slot?: string;
  rescheduleApptId?: string;
}

export interface ConfirmOptions {
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  withReason?: boolean;
  reasonLabel?: string;
  reasonPlaceholder?: string;
  onConfirm: (reason?: string) => void | Promise<void>;
}

interface UIState {
  bookingOpen: boolean;
  bookingPrefill: BookingPrefill | null;
  openApptId: string | null;
  editingPatientId: string | null;
  calendarView: CalendarView;
  confirm: ConfirmOptions | null;
  openBooking: (prefill?: BookingPrefill) => void;
  closeBooking: () => void;
  openAppt: (id: string) => void;
  closeAppt: () => void;
  openPatientEdit: (id: string) => void;
  closePatientEdit: () => void;
  setCalendarView: (v: CalendarView) => void;
  openConfirm: (opts: ConfirmOptions) => void;
  closeConfirm: () => void;
}

export const useUI = create<UIState>((set) => ({
  bookingOpen: false,
  bookingPrefill: null,
  openApptId: null,
  editingPatientId: null,
  calendarView: 'week',
  confirm: null,
  openBooking: (prefill) => set({ bookingOpen: true, bookingPrefill: prefill ?? null }),
  closeBooking: () => set({ bookingOpen: false, bookingPrefill: null }),
  openAppt: (id) => set({ openApptId: id }),
  closeAppt: () => set({ openApptId: null }),
  openPatientEdit: (id) => set({ editingPatientId: id }),
  closePatientEdit: () => set({ editingPatientId: null }),
  setCalendarView: (v) => set({ calendarView: v }),
  openConfirm: (opts) => set({ confirm: opts }),
  closeConfirm: () => set({ confirm: null }),
}));
