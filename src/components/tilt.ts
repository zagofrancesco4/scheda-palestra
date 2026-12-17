/**
 * Pointer-following perspective tilt for `[data-tilt]` plates (max ±4°).
 * Mouse only (hover + fine pointer); off with prefers-reduced-motion. On touch only the CSS press state applies.
 * Writes --rx/--ry (consumed by the plate transform); will-change is set only while the pointer is on a card.
 */
const MAX_DEG = 4;
const canTilt = matchMedia('(hover: hover) and (pointer: fine)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

export function initTilt(): void {
  let el: HTMLElement | null = null;
  let frame = 0;

  const release = (): void => {
    cancelAnimationFrame(frame);
    if (!el) return;
    el.style.removeProperty('--rx');
    el.style.removeProperty('--ry');
    el.style.willChange = '';
    el = null;
  };

  document.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse' || !canTilt.matches || reduced.matches) return release();
      const target = (e.target as Element | null)?.closest<HTMLElement>('[data-tilt]') ?? null;
      if (target !== el) {
        release();
        if (!target) return;
        el = target;
        el.style.willChange = 'transform';
      }
      const { clientX, clientY } = e;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const x = (clientX - r.left) / r.width - 0.5;
        const y = (clientY - r.top) / r.height - 0.5;
        // wide cards: scale Y-rotation down so edges don't swing too far
        const yMax = MAX_DEG * Math.min(1, 420 / r.width);
        el.style.setProperty('--rx', `${(-y * 2 * MAX_DEG).toFixed(2)}deg`);
        el.style.setProperty('--ry', `${(x * 2 * yMax).toFixed(2)}deg`);
      });
    },
    { passive: true },
  );
  document.documentElement.addEventListener('pointerleave', release);
  window.addEventListener('blur', release);
}
