import { h } from '../components/dom';
import { dayStats } from '../components/day-stats';
import { weekStrip } from '../components/week-strip';
import { blockCard } from '../components/block-card';
import { effectiveRest, groupBlocks, restOf } from '../lib/calc';
import { fmtRest } from '../lib/format';
import { href } from '../router';
import type { Giorno, Scheda } from '../lib/types';

function blockList(day: Giorno, data: Scheda): HTMLElement {
  let n = 0;
  return h(
    'ol',
    { class: 'blocks' },
    groupBlocks(day).map((group) => {
      if (group.length === 1 && group[0]) return blockCard(group[0], ++n, day, data);
      const last = group[group.length - 1];
      const rounds = Math.max(...group.map((b) => b.serie));
      const rest = last ? restOf(last, data) : 0;
      return h(
        'li',
        { class: 'superset' },
        h(
          'p',
          { class: 'superset__label' },
          `SUPERSET · ${rounds} ROUNDS · REST ${fmtRest(rest)} AFTER ${String.fromCharCode(64 + group.length)}`,
        ),
        h(
          'ol',
          { class: 'superset__list' },
          group.map((b, i) =>
            blockCard(
              b,
              ++n,
              day,
              data,
              `SUPERSET ${String.fromCharCode(65 + i)}${effectiveRest(b, day, data) === 0 ? ' → ' + String.fromCharCode(66 + i) : ''}`,
            ),
          ),
        ),
      );
    }),
  );
}

export function renderDay(data: Scheda, idx: number, today: number): HTMLElement {
  const day = data.giorni[idx];
  if (!day) return h('p', null, 'Giorno non trovato.');
  const prev = data.giorni[(idx + 6) % 7];
  const next = data.giorni[(idx + 1) % 7];
  const isOff = day.tipo === 'riposo' || day.blocchi.length === 0;

  return h(
    'div',
    { class: 'view view--day' },
    weekStrip(data, today, idx),
    h(
      'header',
      { class: 'day-head' },
      h(
        'div',
        { class: 'day-head__nav' },
        prev
          ? h(
              'a',
              {
                class: 'icon-btn',
                href: href.day(prev.id),
                'aria-label': `Giorno precedente: ${prev.nome}`,
              },
              '←',
            )
          : null,
        h(
          'p',
          { class: 'eyebrow' },
          idx === today ? h('span', { class: 'eyebrow__dot', 'aria-hidden': 'true' }) : null,
          `${day.nome}${idx === today ? ' · TODAY' : ''}`,
        ),
        next
          ? h(
              'a',
              {
                class: 'icon-btn',
                href: href.day(next.id),
                'aria-label': `Giorno successivo: ${next.nome}`,
              },
              '→',
            )
          : null,
      ),
      h('h1', { class: 'display', tabindex: '-1' }, day.titolo),
      isOff ? null : dayStats(day, data),
    ),
    isOff
      ? h(
          'div',
          { class: 'off' },
          h('p', { class: 'off__big', 'aria-hidden': 'true' }, 'OFF'),
          h('p', null, 'RECOVERY · NO SESSION'),
        )
      : blockList(day, data),
  );
}
