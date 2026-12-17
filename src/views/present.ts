import { h } from '../components/dom';
import { anatomy } from '../svg/anatomy';
import { fmtVolume, fmtMinutes, fmtRest, isoWeek, pad2 } from '../lib/format';
import {
  daySeconds,
  effectiveRest,
  groupBlocks,
  isVolumeBlock,
  workSets,
  cardioTotals,
} from '../lib/calc';
import { href } from '../router';
import type { Giorno, Scheda } from '../lib/types';

function column(day: Giorno, data: Scheda, isToday: boolean): HTMLElement {
  const isOff = day.tipo === 'riposo' || day.blocchi.length === 0;
  let n = 0;
  const lift = day.blocchi.filter(isVolumeBlock);
  const p = [...new Set(lift.flatMap((b) => b.muscoli_primari))];
  const s = [...new Set(lift.flatMap((b) => b.muscoli_secondari))];
  return h(
    'section',
    {
      class: 'pcol',
      'data-tipo': day.tipo,
      'data-today': isToday,
      'aria-label': `${day.nome} ${day.titolo}`,
    },
    h(
      'header',
      { class: 'pcol__head' },
      h('h2', { class: 'pcol__day' }, day.nome),
      h('p', { class: 'pcol__title' }, day.titolo),
    ),
    isOff
      ? h('p', { class: 'pcol__off' }, 'OFF')
      : h(
          'ol',
          { class: 'pcol__list' },
          groupBlocks(day).map((g) => {
            const items = g.map((b) => {
              const rest = effectiveRest(b, day, data);
              return h(
                'li',
                { class: 'prow', 'data-cat': b.categoria },
                h('span', { class: 'prow__n' }, pad2(++n)),
                h('span', { class: 'prow__name' }, b.nome),
                h('span', { class: 'prow__vol' }, fmtVolume(b)),
                h(
                  'span',
                  { class: 'prow__meta' },
                  [rest > 0 ? fmtRest(rest) : '', b.avvicinamento ? `+${b.avvicinamento} WU` : '']
                    .filter(Boolean)
                    .join(' · '),
                ),
              );
            });
            return g.length > 1
              ? h(
                  'li',
                  { class: 'pss' },
                  h('span', { class: 'pss__label' }, 'SUPERSET'),
                  h('ol', null, items),
                )
              : items;
          }),
        ),
    isOff
      ? null
      : h(
          'footer',
          { class: 'pcol__foot' },
          h(
            'p',
            null,
            lift.length
              ? `${workSets(day)} SETS · ~${fmtMinutes(daySeconds(day, data))}`
              : `~${fmtMinutes(daySeconds(day, data))}`,
          ),
          p.length || s.length ? h('div', { class: 'pcol__ana' }, anatomy(p, s, false)) : null,
        ),
  );
}

export function renderPresent(data: Scheda, today: number): HTMLElement {
  const t = cardioTotals(data.giorni);
  const total = data.giorni.reduce((a, g) => a + workSets(g), 0);
  const fsBtn = document.fullscreenEnabled
    ? h(
        'button',
        {
          type: 'button',
          class: 'pbtn',
          onclick: () => {
            if (document.fullscreenElement) void document.exitFullscreen();
            else void document.documentElement.requestFullscreen().catch(() => undefined);
          },
        },
        'FULLSCREEN',
      )
    : null;
  return h(
    'div',
    { class: 'view view--present' },
    h(
      'header',
      { class: 'present__head' },
      h(
        'div',
        null,
        h(
          'p',
          { class: 'eyebrow' },
          `W${isoWeek()} · ${data.atleta.altezza_cm} CM · ${data.atleta.peso_kg} KG`,
        ),
        h('h1', { class: 'present__title', tabindex: '-1' }, 'WEEK'),
      ),
      h(
        'dl',
        { class: 'present__totals' },
        h('div', null, h('dt', null, 'SETS'), h('dd', null, total)),
        h('div', null, h('dt', null, 'RUN'), h('dd', null, `${t.runKm} KM`)),
        h('div', null, h('dt', null, 'CARDIO'), h('dd', null, `~${Math.round(t.cardioMin)}'`)),
      ),
      h(
        'div',
        { class: 'present__ctrls' },
        fsBtn,
        h('button', { type: 'button', class: 'pbtn', onclick: () => window.print() }, 'PRINT'),
        h('a', { class: 'pbtn', href: href.home, 'aria-label': 'Esci dalla presentazione' }, '×'),
      ),
    ),
    h(
      'div',
      { class: 'present__grid' },
      data.giorni.map((g, i) => column(g, data, i === today)),
    ),
  );
}
