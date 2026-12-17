/** Rest-end beep via WebAudio. The context is created/resumed inside a user gesture (set check). */
let ctx: AudioContext | null = null;

export function unlockAudio(): void {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
  } catch {
    ctx = null;
  }
}

/** Schedules two short square beeps `delay` seconds from now. Returns a cancel function, or null if audio is unavailable. */
export function scheduleBeep(delay: number): (() => void) | null {
  if (!ctx || ctx.state !== 'running') return null;
  const c = ctx;
  const nodes: OscillatorNode[] = [];
  const t0 = c.currentTime + Math.max(0, delay);
  for (const [at, len] of [
    [0, 0.14],
    [0.22, 0.32],
  ] as const) {
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'square';
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.0001, t0 + at);
    gain.gain.exponentialRampToValueAtTime(0.12, t0 + at + 0.01);
    gain.gain.setValueAtTime(0.12, t0 + at + len - 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + at + len);
    osc.connect(gain).connect(c.destination);
    osc.start(t0 + at);
    osc.stop(t0 + at + len + 0.02);
    nodes.push(osc);
  }
  return () =>
    nodes.forEach((n) => {
      try {
        n.stop();
      } catch {
        /* already stopped */
      }
    });
}

export const vibrate = (): void => {
  if ('vibrate' in navigator) navigator.vibrate([200, 100, 200]);
};
