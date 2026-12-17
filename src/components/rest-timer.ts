import { h } from './dom';
import { addTime, beepScheduled, getTimer, stopTimer, timerEvents } from '../lib/timer';
import { scheduleBeep, vibrate } from '../lib/sound';

const fmt = (ms: number): string => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/** Persistent rest-timer bar. One instance, moved into the open <dialog> so it stays interactive. */
export function createRestTimer(): { el: HTMLElement; mountIn: (parent: Element) => void } {
  const label = h('p', { class: 'timer__label' });
  const time = h('p', { class: 'timer__time', role: 'timer', 'aria-live': 'off' });
  const bar = h('span', { class: 'timer__bar', 'aria-hidden': 'true' });
  const status = h('p', { class: 'sr-only', 'aria-live': 'assertive' });
  const btn = (text: string, aria: string, fn: () => void): HTMLButtonElement =>
    h('button', { type: 'button', class: 'timer__btn', 'aria-label': aria, onclick: fn }, text);

  const el = h(
    'aside',
    { class: 'timer', 'aria-label': 'Timer recupero', hidden: true },
    bar,
    h('div', { class: 'timer__body' }, label, time),
    h(
      'div',
      { class: 'timer__ctrls' },
      btn('−15', 'Meno 15 secondi', () => addTime(-15)),
      btn('+15', 'Più 15 secondi', () => addTime(15)),
      btn('×', 'Ferma timer', stopTimer),
    ),
    status,
  );

  let raf = 0;
  let doneAt = 0;
  let firedFor = 0;

  const tick = (): void => {
    cancelAnimationFrame(raf);
    const t = getTimer();
    if (!t) {
      el.hidden = true;
      el.removeAttribute('data-done');
      return;
    }
    el.hidden = false;
    const left = t.end - Date.now();
    if (left > 0) {
      el.removeAttribute('data-done');
      label.textContent = `REST · ${t.label}`;
      time.textContent = fmt(left);
      bar.style.transform = `scaleX(${left / (t.total * 1000)})`;
      raf = requestAnimationFrame(() => setTimeout(tick, 200));
      return;
    }
    // finished; a timer that ended long ago (reload hours later) is dropped silently
    if (left < -10000) return stopTimer();
    if (firedFor !== t.end) {
      firedFor = t.end;
      doneAt = Date.now();
      vibrate();
      if (!beepScheduled() && left > -2000) scheduleBeep(0);
      status.textContent = 'Recupero finito';
    }
    el.setAttribute('data-done', '');
    label.textContent = t.label;
    time.textContent = 'GO';
    bar.style.transform = 'scaleX(0)';
    if (Date.now() - doneAt > 6000) stopTimer();
    else raf = requestAnimationFrame(() => setTimeout(tick, 500));
  };

  timerEvents.addEventListener('change', tick);
  document.addEventListener('visibilitychange', tick);
  window.addEventListener('storage', (e) => e.key === 'scheda:timer' && tick());
  el.addEventListener('click', (e) => {
    if (el.hasAttribute('data-done') && !(e.target as Element).closest('button')) stopTimer();
  });
  tick();

  return { el, mountIn: (parent) => parent.append(el) };
}

let instance: ReturnType<typeof createRestTimer> | null = null;
/** Lazily created singleton. */
export const restTimer = (): ReturnType<typeof createRestTimer> => (instance ??= createRestTimer());
