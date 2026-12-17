import type { Blocco } from './types';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** 0 = Monday … 6 = Sunday, in Europe/Rome regardless of device timezone. */
export function todayIndex(now = new Date()): number {
  const wd = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Rome', weekday: 'short' }).format(
    now,
  );
  return Math.max(0, WEEKDAYS.indexOf(wd));
}

/** YYYY-MM-DD in Europe/Rome (used as daily reset key). */
export const romeDateKey = (now = new Date()): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' }).format(now);

/** ISO week number of the current Rome date. */
export function isoWeek(now = new Date()): number {
  const [y, m, d] = romeDateKey(now).split('-').map(Number) as [number, number, number];
  const date = new Date(Date.UTC(y, m - 1, d));
  const day = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  return Math.ceil(((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

export const pad2 = (n: number): string => String(n).padStart(2, '0');

/** 180 → "3:00" */
export const fmtRest = (s: number): string => `${Math.floor(s / 60)}:${pad2(s % 60)}`;

/** Total minutes, rounded to 5. */
export const fmtMinutes = (s: number): string => `${Math.round(s / 300) * 5}'`;

/** Dominant datum of a block card: "6×3", "3×10–12", "5 KM", "60'". */
export function fmtVolume(b: Blocco): string {
  if (b.categoria === 'cardio' || b.serie === 1) {
    if (b.distanza_km !== null) return `${b.distanza_km} KM`;
    if (b.durata_min !== null) return `${b.durata_min}'`;
  }
  return `${b.serie}×${b.reps.replace(/-/g, '–')}`;
}
