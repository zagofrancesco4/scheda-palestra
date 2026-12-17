import { romeDateKey } from './format';
import { isVolumeBlock } from './calc';
import type { Giorno } from './types';

/** Sets done today, per `${dayId}/${blockId}`. Stored in localStorage, wiped when the Rome date changes. */
const KEY = 'scheda:sets';

interface State {
  date: string;
  done: Record<string, boolean[]>;
}

export const trackerEvents = new EventTarget();

function read(): State {
  const today = romeDateKey();
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null') as State | null;
    if (raw && raw.date === today && typeof raw.done === 'object') return raw;
  } catch {
    /* corrupted → reset */
  }
  return { date: today, done: {} };
}

function write(s: State): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* storage full / private mode: keep working in memory for this view */
  }
  trackerEvents.dispatchEvent(new Event('change'));
}

const k = (dayId: string, blockId: string): string => `${dayId}/${blockId}`;

export function getSets(dayId: string, blockId: string, n: number): boolean[] {
  const v = read().done[k(dayId, blockId)] ?? [];
  return Array.from({ length: n }, (_, i) => v[i] === true);
}

/** Toggles set i, returns its new value. */
export function toggleSet(dayId: string, blockId: string, i: number, n: number): boolean {
  const s = read();
  const sets = getSets(dayId, blockId, n);
  sets[i] = !sets[i];
  s.done[k(dayId, blockId)] = sets;
  write(s);
  return sets[i] === true;
}

export function resetSets(dayId: string, blockId: string): void {
  const s = read();
  const key = k(dayId, blockId);
  s.done = Object.fromEntries(Object.entries(s.done).filter(([x]) => x !== key));
  write(s);
}

/** Working sets (volume categories) checked today for a day. */
export function dayProgress(day: Giorno): { done: number; total: number } {
  let done = 0;
  let total = 0;
  for (const b of day.blocchi.filter(isVolumeBlock)) {
    total += b.serie;
    done += getSets(day.id, b.id, b.serie).filter(Boolean).length;
  }
  return { done, total };
}
