import { h } from './dom';
import { sectionHead } from './ui';
import { CATEGORY_LABEL, blockMeta } from './block-card';
import { anatomy } from '../svg/anatomy';
import { movement } from '../svg/movements';
import { coachingFor } from '../lib/coaching';
import { fmtVolume, pad2 } from '../lib/format';
import { muscleLabel } from '../lib/muscles';
import { href } from '../router';
import type { Blocco, Giorno, Scheda } from '../lib/types';

/** Navigate inside the detail without growing history (close → back still returns to the list). */
const replaceNav = (e: Event): void => {
  const a = e.currentTarget as HTMLAnchorElement;
  e.preventDefault();
  location.replace(a.href);
};

function muscleLegend(b: Blocco): HTMLElement {
  const row = (cls: string, label: string, ms: string[]): HTMLElement | null =>
    ms.length
      ? h(
          'p',
          { class: `legend ${cls}` },
          h('span', { class: 'legend__k' }, label),
          ms.map(muscleLabel).join(' · '),
        )
      : null;
  return h(
    'div',
    { class: 'legend-wrap' },
    row('legend--p', 'PRIMARY', b.muscoli_primari),
    row('legend--s', 'SECONDARY', b.muscoli_secondari),
  );
}

export interface DetailOptions {
  onClose: () => void;
  /** extra content appended at the end (set tracker, F4) */
  extra?: (b: Blocco) => HTMLElement | null;
}

export function renderDetail(
  b: Blocco,
  day: Giorno,
  data: Scheda,
  opts: DetailOptions,
): HTMLElement {
  const i = day.blocchi.indexOf(b);
  const prev = day.blocchi[i - 1];
  const next = day.blocchi[i + 1];
  const coaching = coachingFor(b.id);
  const mv = movement(b.id, b.nome);
  const titleId = `detail-title-${b.id}`;

  return h(
    'article',
    { class: 'detail', 'aria-labelledby': titleId },
    h(
      'header',
      { class: 'detail__head' },
      h(
        'p',
        { class: 'eyebrow' },
        `${pad2(i + 1)} / ${pad2(day.blocchi.length)} · ${CATEGORY_LABEL[b.categoria]}`,
      ),
      h(
        'button',
        {
          class: 'icon-btn detail__close',
          type: 'button',
          'aria-label': 'Chiudi',
          onclick: opts.onClose,
        },
        '×',
      ),
      h('h2', { class: 'detail__title', id: titleId, tabindex: '-1' }, b.nome),
      h('p', { class: 'detail__vol' }, fmtVolume(b)),
      h('p', { class: 'detail__meta' }, blockMeta(b, day, data).join(' · ')),
    ),
    b.note ? h('p', { class: 'detail__note' }, b.note) : null,
    opts.extra?.(b) ?? null,
    mv
      ? h(
          'section',
          { class: 'detail__sec' },
          sectionHead('MOVEMENT', 'START ⇄ END'),
          h('div', { class: 'detail__mv' }, mv),
        )
      : null,
    b.muscoli_primari.length || b.muscoli_secondari.length
      ? h(
          'section',
          { class: 'detail__sec' },
          sectionHead('MUSCLES'),
          h('div', { class: 'detail__ana' }, anatomy(b.muscoli_primari, b.muscoli_secondari)),
          muscleLegend(b),
        )
      : null,
    coaching
      ? h(
          'section',
          { class: 'detail__sec detail__coach' },
          h(
            'div',
            null,
            sectionHead('CUES'),
            h(
              'ol',
              { class: 'cues' },
              coaching.cues.map((c, k) =>
                h('li', null, h('span', { 'aria-hidden': 'true' }, pad2(k + 1)), c),
              ),
            ),
          ),
          h(
            'div',
            null,
            sectionHead('ERRORS'),
            h(
              'ul',
              { class: 'cues cues--x' },
              coaching.errors.map((c) =>
                h('li', null, h('span', { 'aria-hidden': 'true' }, '×'), c),
              ),
            ),
          ),
        )
      : null,
    b.video
      ? h(
          'a',
          { class: 'btn', href: b.video, target: '_blank', rel: 'noopener noreferrer' },
          'VIDEO',
          h('span', { 'aria-hidden': 'true' }, '↗'),
        )
      : null,
    h(
      'nav',
      { class: 'detail__pager', 'aria-label': 'Esercizi' },
      prev
        ? h(
            'a',
            { class: 'pager', href: href.day(day.id, prev.id), onclick: replaceNav },
            h('span', null, '← PREV'),
            prev.nome,
          )
        : h('span'),
      next
        ? h(
            'a',
            { class: 'pager pager--next', href: href.day(day.id, next.id), onclick: replaceNav },
            h('span', null, 'NEXT →'),
            next.nome,
          )
        : h('span'),
    ),
  );
}

/** Desktop side panel when nothing is selected: the session's combined muscle map. */
export function renderDayMap(day: Giorno): HTMLElement {
  const vol = day.blocchi.filter((b) => b.categoria !== 'cardio' && b.categoria !== 'mobilita');
  const p = [...new Set(vol.flatMap((b) => b.muscoli_primari))];
  const s = [...new Set(vol.flatMap((b) => b.muscoli_secondari))];
  return h(
    'div',
    { class: 'detail detail--map' },
    sectionHead('SESSION MAP', day.nome),
    p.length || s.length
      ? h('div', { class: 'detail__ana' }, anatomy(p, s))
      : h('p', { class: 'lead' }, 'NO LIFTING'),
    h('p', { class: 'lead' }, 'SELECT AN EXERCISE'),
  );
}
