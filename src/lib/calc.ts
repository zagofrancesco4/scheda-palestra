import type { Blocco, Giorno, Scheda } from './types';

/** Seconds of work per set used in the duration estimate. */
export const WORK_PER_SET_S = 40;
/** Z2 pace used to estimate run time when only distance is known (6'00"/km). */
export const Z2_PACE_S_PER_KM = 360;

const VOLUME_CATEGORIES = new Set(['forza', 'composto', 'isolamento']);

/** Blocks grouped by superset links (union-find), in order of first appearance. */
export function groupBlocks(day: Giorno): Blocco[][] {
  const parent = new Map(day.blocchi.map((b) => [b.id, b.id]));
  const find = (id: string): string => {
    let p = parent.get(id) ?? id;
    while (p !== id) [id, p] = [p, parent.get(p) ?? p];
    return id;
  };
  for (const b of day.blocchi)
    if (b.superset_con !== null && parent.has(b.superset_con))
      parent.set(find(b.id), find(b.superset_con));
  const groups = new Map<string, Blocco[]>();
  for (const b of day.blocchi) {
    const root = find(b.id);
    const g = groups.get(root);
    if (g) g.push(b);
    else groups.set(root, [b]);
  }
  return [...groups.values()];
}

/** Configured rest for a block (null → category default; cardio/mobility → 0). */
export function restOf(b: Blocco, s: Scheda): number {
  if (b.recupero_s !== null) return b.recupero_s;
  const c = b.categoria;
  return c === 'forza' || c === 'composto' || c === 'isolamento' ? s.recuperi_default_s[c] : 0;
}

/** Rest actually taken after a set: inside a superset only the last exercise rests. */
export function effectiveRest(b: Blocco, day: Giorno, s: Scheda): number {
  const group = groupBlocks(day).find((g) => g.includes(b));
  if (group && group.length > 1 && group[group.length - 1] !== b) return 0;
  return restOf(b, s);
}

/** Block duration in seconds: durata_min > distance at Z2 pace > Σ serie × (40 s + rest). */
export function blockSeconds(b: Blocco, day: Giorno, s: Scheda): number {
  if (b.durata_min !== null) return b.durata_min * 60;
  if (b.distanza_km !== null) return b.distanza_km * Z2_PACE_S_PER_KM;
  return b.serie * (WORK_PER_SET_S + effectiveRest(b, day, s));
}

export const daySeconds = (day: Giorno, s: Scheda): number =>
  day.blocchi.reduce((t, b) => t + blockSeconds(b, day, s), 0);

export const isVolumeBlock = (b: Blocco): boolean => VOLUME_CATEGORIES.has(b.categoria);

export const workSets = (day: Giorno): number =>
  day.blocchi.filter(isVolumeBlock).reduce((t, b) => t + b.serie, 0);

export interface MuscleVolume {
  primary: number;
  secondary: number;
}

/** Working sets per muscle (strength categories only). Primary = full set, secondary tracked apart. */
export function volumeByMuscle(days: Giorno[]): Map<string, MuscleVolume> {
  const vol = new Map<string, MuscleVolume>();
  const get = (m: string): MuscleVolume => {
    let v = vol.get(m);
    if (!v) vol.set(m, (v = { primary: 0, secondary: 0 }));
    return v;
  };
  for (const d of days)
    for (const b of d.blocchi) {
      if (!isVolumeBlock(b)) continue;
      b.muscoli_primari.forEach((m) => (get(m).primary += b.serie));
      b.muscoli_secondari.forEach((m) => (get(m).secondary += b.serie));
    }
  return new Map(
    [...vol].sort((a, b) => b[1].primary - a[1].primary || b[1].secondary - a[1].secondary),
  );
}

export interface CardioTotals {
  runKm: number;
  otherKm: number;
  cardioMin: number;
}

export function cardioTotals(days: Giorno[]): CardioTotals {
  const t: CardioTotals = { runKm: 0, otherKm: 0, cardioMin: 0 };
  for (const d of days)
    for (const b of d.blocchi) {
      if (b.categoria !== 'cardio') continue;
      const isRun = /\b(run|corsa)\b/i.test(b.nome);
      if (b.distanza_km !== null) {
        if (isRun) t.runKm += b.distanza_km;
        else t.otherKm += b.distanza_km;
      }
      if (b.durata_min !== null) t.cardioMin += b.durata_min;
      else if (b.distanza_km !== null) t.cardioMin += (b.distanza_km * Z2_PACE_S_PER_KM) / 60;
    }
  return t;
}
