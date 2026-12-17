import { stat, statRow } from './ui';
import { daySeconds, isVolumeBlock, workSets } from '../lib/calc';
import { fmtMinutes } from '../lib/format';
import { dayProgress } from '../lib/tracker';
import type { Giorno, Scheda } from '../lib/types';

const setsValue = (day: Giorno): string | number => {
  const p = dayProgress(day);
  return p.done ? `${p.done}/${workSets(day)}` : workSets(day);
};

/** EX / SETS / TIME for lifting days; KM (or MIN) / TIME / ZONE for pure cardio days. */
export function dayStats(day: Giorno, data: Scheda): HTMLElement {
  const time = stat('TIME', `~${fmtMinutes(daySeconds(day, data))}`);
  if (day.blocchi.some(isVolumeBlock))
    return statRow(stat('EX', day.blocchi.length), stat('SETS', setsValue(day)), time);
  const km = day.blocchi.reduce((t, b) => t + (b.distanza_km ?? 0), 0);
  const zone = day.blocchi.some((b) => /\bZ2\b/i.test(b.nome)) ? 'Z2' : '—';
  return statRow(
    km ? stat('DIST', km, 'KM') : stat('EX', day.blocchi.length),
    time,
    stat('ZONE', zone),
  );
}
