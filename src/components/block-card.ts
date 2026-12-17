import { h } from './dom';
import { href } from '../router';
import { blockSeconds, effectiveRest } from '../lib/calc';
import { fmtMinutes, fmtRest, fmtVolume, pad2 } from '../lib/format';
import { muscleLabel } from '../lib/muscles';
import type { Blocco, Categoria, Giorno, Scheda } from '../lib/types';

export const CATEGORY_LABEL: Record<Categoria, string> = {
  forza: 'STRENGTH',
  composto: 'COMPOUND',
  isolamento: 'ISOLATION',
  cardio: 'CARDIO',
  mobilita: 'MOBILITY',
};

/** Card metadata line: REST / warm-up sets / load / estimate. */
export function blockMeta(b: Blocco, day: Giorno, data: Scheda): string[] {
  const meta: string[] = [];
  if (b.categoria === 'cardio' || b.durata_min !== null) {
    if (b.distanza_km !== null && b.durata_min === null)
      meta.push(`EST ~${fmtMinutes(blockSeconds(b, day, data))}`);
    if (/\bZ2\b/i.test(b.nome)) meta.push('Z2');
  } else {
    const rest = effectiveRest(b, day, data);
    if (rest > 0) meta.push(`REST ${fmtRest(rest)}`);
    else if (b.superset_con !== null) meta.push('NO REST');
  }
  if (b.avvicinamento > 0) meta.push(`+${b.avvicinamento} WARM-UP`);
  if (b.carico_kg !== null) meta.push(`@ ${b.carico_kg} KG`);
  return meta;
}

export function muscleTags(b: Blocco): HTMLElement | null {
  if (!b.muscoli_primari.length && !b.muscoli_secondari.length) return null;
  return h(
    'ul',
    { class: 'tags', 'aria-label': 'Muscoli' },
    b.muscoli_primari.map((m) => h('li', { class: 'tag tag--primary' }, muscleLabel(m))),
    b.muscoli_secondari.map((m) => h('li', { class: 'tag' }, muscleLabel(m))),
  );
}

export function blockCard(
  b: Blocco,
  n: number,
  day: Giorno,
  data: Scheda,
  ssLabel?: string,
): HTMLElement {
  const vol = fmtVolume(b);
  return h(
    'li',
    { class: 'block', 'data-cat': b.categoria, id: `b-${b.id}` },
    h(
      'a',
      { class: 'block__link', href: href.day(day.id, b.id), 'data-tilt': '' },
      h('span', { class: 'block__num', 'aria-hidden': 'true' }, pad2(n)),
      h('span', { class: 'block__cat' }, ssLabel ?? CATEGORY_LABEL[b.categoria]),
      h('h3', { class: 'block__name' }, b.nome),
      h('span', { class: 'block__vol', 'aria-label': vol.replace('×', ' per ') }, vol),
      h('p', { class: 'block__meta' }, blockMeta(b, day, data).join(' · ')),
      muscleTags(b),
      b.note ? h('p', { class: 'block__note' }, b.note) : null,
      h(
        'span',
        { class: 'block__prog', 'aria-hidden': 'true' },
        Array.from({ length: b.serie }, () => h('i')),
      ),
    ),
  );
}
