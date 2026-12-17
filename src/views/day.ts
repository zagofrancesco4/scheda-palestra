import { h } from '../components/dom';
import { weekStrip } from '../components/week-strip';
import { blockCard } from '../components/block-card';
import { renderDayMap, renderDetail } from '../components/detail';
import type { DetailOptions } from '../components/detail';
import { setTracker } from '../components/set-tracker';
import { restTimer } from '../components/rest-timer';
import { dayStats as dayStatsEl } from '../components/day-stats';
import { getSets, trackerEvents } from '../lib/tracker';
import { effectiveRest, groupBlocks, restOf } from '../lib/calc';
import { fmtRest } from '../lib/format';
import { href } from '../router';
import type { Giorno, Scheda } from '../lib/types';

const DESKTOP = '(min-width: 1024px)';

function blockList(day: Giorno, data: Scheda): HTMLElement {
  let n = 0;
  const letter = (k: number): string => String.fromCharCode(65 + k);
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
          `SUPERSET · ${rounds} ROUNDS · REST ${fmtRest(rest)} AFTER ${letter(group.length - 1)}`,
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
              `SUPERSET ${letter(i)}${effectiveRest(b, day, data) === 0 ? ` → ${letter(i + 1)}` : ''}`,
            ),
          ),
        ),
      );
    }),
  );
}

export interface DayView {
  el: HTMLElement;
  /** Show detail for a block (null = list only). */
  select: (blockId: string | null) => void;
  destroy: () => void;
}

export function createDayView(
  data: Scheda,
  idx: number,
  today: number,
  base: DetailOptions,
): DayView {
  const day = data.giorni[idx];
  if (!day) throw new Error(`giorno ${idx} mancante`);
  const prev = data.giorni[(idx + 6) % 7];
  const next = data.giorni[(idx + 1) % 7];
  const isOff = day.tipo === 'riposo' || day.blocchi.length === 0;
  const isToday = idx === today;
  const opts: DetailOptions = { ...base, extra: (b) => setTracker(b, day, data) };

  const pane = h('aside', { class: 'day-layout__pane', 'aria-label': 'Dettaglio esercizio' });
  const sheet = h('dialog', { class: 'sheet', 'aria-label': 'Dettaglio esercizio' });
  sheet.addEventListener('cancel', (e) => {
    e.preventDefault();
    opts.onClose();
  });
  sheet.addEventListener('close', () => restTimer().mountIn(document.body));
  sheet.addEventListener('click', (e) => {
    if (e.target === sheet) opts.onClose(); // backdrop
  });

  const el = h(
    'div',
    { class: 'view view--day' },
    weekStrip(data, today, idx),
    h(
      'div',
      { class: 'day-layout' },
      h(
        'div',
        { class: 'day-layout__main' },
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
              isToday ? h('span', { class: 'eyebrow__dot', 'aria-hidden': 'true' }) : null,
              `${day.nome}${isToday ? ' · TODAY' : ''}`,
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
          isOff ? null : dayStatsEl(day, data),
        ),
        isOff
          ? h(
              'div',
              { class: 'off' },
              h('p', { class: 'off__big', 'aria-hidden': 'true' }, 'OFF'),
              h('p', null, 'RECOVERY · NO SESSION'),
            )
          : blockList(day, data),
      ),
      isOff ? null : pane,
    ),
    sheet,
  );

  const mq = matchMedia(DESKTOP);
  let current: string | null = null;

  const select = (blockId: string | null): void => {
    current = blockId;
    const block = blockId ? day.blocchi.find((b) => b.id === blockId) : undefined;
    el.querySelectorAll('.block__link[aria-current]').forEach((a) =>
      a.removeAttribute('aria-current'),
    );
    if (block)
      el.querySelector(`#b-${CSS.escape(block.id)} .block__link`)?.setAttribute(
        'aria-current',
        'true',
      );

    if (mq.matches) {
      if (sheet.open) sheet.close();
      sheet.replaceChildren();
      pane.replaceChildren(block ? renderDetail(block, day, data, opts) : renderDayMap(day));
      pane.scrollTop = 0;
      return;
    }
    pane.replaceChildren();
    if (!block) {
      if (sheet.open) sheet.close();
      return;
    }
    sheet.replaceChildren(renderDetail(block, day, data, opts));
    sheet.scrollTop = 0;
    if (!sheet.open) {
      sheet.showModal();
      restTimer().mountIn(sheet);
    }
    sheet.querySelector<HTMLElement>('.detail__title')?.focus({ preventScroll: true });
  };

  const onMq = (): void => select(current);
  mq.addEventListener('change', onMq);

  /** Card progress segments + live SETS stat. */
  const paintProgress = (): void => {
    for (const b of day.blocchi) {
      const sets = getSets(day.id, b.id, b.serie);
      el.querySelectorAll(`#b-${CSS.escape(b.id)} .block__prog i`).forEach((seg, i) =>
        seg.classList.toggle('on', sets[i] === true),
      );
      el.querySelector(`#b-${CSS.escape(b.id)}`)?.toggleAttribute(
        'data-complete',
        sets.every(Boolean),
      );
    }
    el.querySelector('.day-head .stat-row')?.replaceWith(dayStatsEl(day, data));
  };
  paintProgress();
  trackerEvents.addEventListener('change', paintProgress);

  return {
    el,
    select,
    destroy: () => {
      mq.removeEventListener('change', onMq);
      trackerEvents.removeEventListener('change', paintProgress);
      if (sheet.open) sheet.close();
    },
  };
}
