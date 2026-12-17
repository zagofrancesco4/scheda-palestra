import { h } from './dom';
import { href } from '../router';
import type { Scheda } from '../lib/types';

const shortTitle = (t: string): string => {
  const w = (t.split(/[\s/+]+/)[0] ?? t).trim();
  return w.length > 6 ? `${w.slice(0, 4)}.` : w;
};

/** 7-day strip. `selected` = day being viewed (or -1), `today` = Europe/Rome weekday index. */
export function weekStrip(data: Scheda, today: number, selected = -1): HTMLElement {
  return h(
    'nav',
    { class: 'week', 'aria-label': 'Settimana' },
    h(
      'ol',
      { class: 'week__list' },
      data.giorni.map((g, i) =>
        h(
          'li',
          null,
          h(
            'a',
            {
              class: 'week__day',
              href: href.day(g.id),
              'data-tipo': g.tipo,
              'data-today': i === today,
              'aria-current':
                i === selected ? 'page' : i === today && selected === -1 ? 'date' : null,
            },
            h('span', { class: 'week__name' }, g.nome),
            h('span', { class: 'week__tag' }, shortTitle(g.titolo)),
            h('span', { class: 'week__glyph', 'aria-hidden': 'true' }),
            i === today ? h('span', { class: 'sr-only' }, ' (oggi)') : null,
          ),
        ),
      ),
    ),
  );
}
