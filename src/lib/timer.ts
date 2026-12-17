import { scheduleBeep } from './sound';

/** Rest timer state. Absolute end timestamp in localStorage → survives view changes and reloads. */
const KEY = 'scheda:timer';

export interface TimerState {
  end: number; // epoch ms
  total: number; // seconds
  label: string;
}

export const timerEvents = new EventTarget();
let cancelBeep: (() => void) | null = null;

export function getTimer(): TimerState | null {
  try {
    const t = JSON.parse(localStorage.getItem(KEY) ?? 'null') as TimerState | null;
    return t && typeof t.end === 'number' ? t : null;
  } catch {
    return null;
  }
}

function set(t: TimerState | null): void {
  cancelBeep?.();
  cancelBeep = null;
  try {
    if (t) localStorage.setItem(KEY, JSON.stringify(t));
    else localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  if (t) cancelBeep = scheduleBeep((t.end - Date.now()) / 1000);
  timerEvents.dispatchEvent(new Event('change'));
}

export const startTimer = (seconds: number, label: string): void =>
  set({ end: Date.now() + seconds * 1000, total: seconds, label });

/** ±seconds on the running timer (never below now). */
export function addTime(delta: number): void {
  const t = getTimer();
  if (!t) return;
  const end = Math.max(Date.now(), t.end + delta * 1000);
  set({ ...t, end, total: Math.max(t.total + delta, 1) });
}

export const stopTimer = (): void => set(null);

/** True if the beep for the current timer was scheduled in this page (so don't beep twice). */
export const beepScheduled = (): boolean => cancelBeep !== null;
