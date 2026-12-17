import { h } from './dom';
import { sectionHead } from './ui';
import { effectiveRest } from '../lib/calc';
import { getSets, resetSets, toggleSet, trackerEvents } from '../lib/tracker';
import { startTimer } from '../lib/timer';
import { unlockAudio } from '../lib/sound';
import { fmtRest } from '../lib/format';
import type { Blocco, Giorno, Scheda } from '../lib/types';

/** One toggle per working set. Checking a set starts the rest timer (if rest > 0). */
export function setTracker(b: Blocco, day: Giorno, data: Scheda): HTMLElement {
  const n = b.serie;
  const rest = effectiveRest(b, day, data);
  const count = h('span', null);
  const buttons = Array.from({ length: n }, (_, i) =>
    h(
      'button',
      {
        type: 'button',
        class: 'set',
        'aria-label': `Serie ${i + 1} di ${n}`,
        onclick: () => {
          unlockAudio();
          const on = toggleSet(day.id, b.id, i, n);
          if (on && rest > 0) startTimer(rest, `${b.nome} · SET ${i + 1}/${n}`);
        },
      },
      n === 1 ? 'DONE' : String(i + 1),
    ),
  );
  const resetBtn = h(
    'button',
    { type: 'button', class: 'link-btn', onclick: () => resetSets(day.id, b.id) },
    'RESET',
  );

  const paint = (): void => {
    const sets = getSets(day.id, b.id, n);
    sets.forEach((on, i) => buttons[i]?.setAttribute('aria-pressed', String(on)));
    const done = sets.filter(Boolean).length;
    count.textContent = `${done}/${n}`;
    resetBtn.hidden = done === 0;
  };
  paint();
  const el = h(
    'section',
    { class: 'detail__sec tracker' },
    sectionHead('SETS', count),
    h('div', { class: 'tracker__grid', style: `--n:${Math.min(n, 6)}` }, buttons),
    h(
      'p',
      { class: 'tracker__foot' },
      h(
        'span',
        null,
        rest > 0
          ? `CHECK → REST ${fmtRest(rest)}`
          : b.superset_con
            ? 'NO REST → NEXT EXERCISE'
            : 'NO TIMER',
      ),
      resetBtn,
    ),
  );
  // repaint on any change; detach automatically once the element leaves the DOM
  const onChange = (): void => {
    if (!el.isConnected) return trackerEvents.removeEventListener('change', onChange);
    paint();
  };
  trackerEvents.addEventListener('change', onChange);
  return el;
}
