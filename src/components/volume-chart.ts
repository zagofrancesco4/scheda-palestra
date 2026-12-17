import { h } from './dom';
import { muscleLabel } from '../lib/muscles';
import type { MuscleVolume } from '../lib/calc';

/** Weekly working sets per muscle: primary bar in accent, secondary stacked at 35%. */
export function volumeChart(vol: Map<string, MuscleVolume>): HTMLElement {
  const rows = [...vol].filter(([, v]) => v.primary > 0);
  const max = Math.max(1, ...rows.map(([, v]) => v.primary + v.secondary));
  return h(
    'figure',
    { class: 'volume' },
    h(
      'table',
      { class: 'volume__table' },
      h('caption', { class: 'sr-only' }, 'Serie di lavoro settimanali per muscolo'),
      h(
        'thead',
        { class: 'sr-only' },
        h(
          'tr',
          null,
          h('th', { scope: 'col' }, 'Muscolo'),
          h('th', { scope: 'col' }, 'Grafico'),
          h('th', { scope: 'col' }, 'Serie primarie'),
          h('th', { scope: 'col' }, 'Serie secondarie'),
        ),
      ),
      h(
        'tbody',
        null,
        rows.map(([m, v]) =>
          h(
            'tr',
            null,
            h('th', { scope: 'row', class: 'volume__muscle' }, muscleLabel(m)),
            h(
              'td',
              { class: 'volume__bar', 'aria-hidden': 'true' },
              h('span', { class: 'volume__p', style: `width:${(v.primary / max) * 100}%` }),
              h('span', { class: 'volume__s', style: `width:${(v.secondary / max) * 100}%` }),
            ),
            h('td', { class: 'volume__n' }, v.primary),
            h('td', { class: 'volume__sec' }, v.secondary ? `+${v.secondary}` : ''),
          ),
        ),
      ),
    ),
    h(
      'figcaption',
      { class: 'volume__legend' },
      h('span', { class: 'key key--p' }, 'PRIMARY'),
      h('span', { class: 'key key--s' }, 'SECONDARY'),
      h('span', null, 'SETS / WEEK'),
    ),
  );
}
