/**
 * Stick-figure movement schemes: side view, two poses (start → end), SMIL loop.
 * Each movement only declares joint coordinates; the engine draws and animates.
 */
export type Pt = readonly [number, number];
export type Joint =
  'head' | 'shoulder' | 'elbow' | 'hand' | 'hip' | 'knee' | 'ankle' | 'toe' | 'load';
export type Pose = Record<Joint, Pt>;

export interface Movement {
  /** viewBox, aspect 200×220 */
  viewBox: string;
  start: Pose;
  end: Pose;
  /** y of the floor line, if any */
  floor?: number;
  /** static props (bench, pull-up bar) as SVG markup */
  props?: string;
  /** load hangs from the hip (dip belt) */
  belt?: boolean;
  /** seconds per loop */
  dur?: number;
  /** contact shadow on the floor: [centre x, half width]; default under the start-pose foot */
  shadow?: readonly [number, number];
}

const SEGMENTS: [Joint, Joint][] = [
  ['ankle', 'toe'],
  ['knee', 'ankle'],
  ['hip', 'knee'],
  ['shoulder', 'hip'],
  ['shoulder', 'elbow'],
  ['elbow', 'hand'],
];

// hold start → move → hold end → return
const KEY_TIMES = '0;0.12;0.5;0.62;1';
const SPLINES = '0 0 1 1;0.4 0 0.2 1;0 0 1 1;0.4 0 0.2 1';

const anim = (attr: string, a: number, b: number, dur: number): string =>
  a === b
    ? ''
    : `<animate attributeName="${attr}" dur="${dur}s" repeatCount="indefinite" calcMode="spline" keyTimes="${KEY_TIMES}" keySplines="${SPLINES}" values="${a};${a};${b};${b};${a}"/>`;

function line(cls: string, [j1, j2]: [Joint, Joint], s: Pose, e: Pose | null, dur: number): string {
  const [x1, y1] = s[j1];
  const [x2, y2] = s[j2];
  const kids = e
    ? anim('x1', x1, e[j1][0], dur) +
      anim('y1', y1, e[j1][1], dur) +
      anim('x2', x2, e[j2][0], dur) +
      anim('y2', y2, e[j2][1], dur)
    : '';
  return `<line class="${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${kids}</line>`;
}

function circle(cls: string, j: Joint, r: number, s: Pose, e: Pose | null, dur: number): string {
  const [cx, cy] = s[j];
  const kids = e ? anim('cx', cx, e[j][0], dur) + anim('cy', cy, e[j][1], dur) : '';
  return `<circle class="${cls}" cx="${cx}" cy="${cy}" r="${r}">${kids}</circle>`;
}

function body(m: Movement, pose: Pose, to: Pose | null, ghost: boolean): string {
  const dur = m.dur ?? 3.2;
  const c = ghost ? 'mv__ghost' : 'mv__bone';
  const segs = SEGMENTS.map((s) => line(c, s, pose, to, dur)).join('');
  const belt = m.belt
    ? line(ghost ? 'mv__ghost mv__ghost--thin' : 'mv__chain', ['hip', 'load'], pose, to, dur)
    : '';
  const head = circle(ghost ? 'mv__ghost-head' : 'mv__head', 'head', 9, pose, to, dur);
  const load = circle(ghost ? 'mv__ghost-load' : 'mv__load', 'load', 12, pose, to, dur);
  return belt + segs + head + load;
}

export function movementSvg(m: Movement, label: string): string {
  const [sx, sy] = m.start.load;
  const [ex, ey] = m.end.load;
  const floor =
    m.floor === undefined
      ? ''
      : `<line class="mv__floor" x1="0" x2="200" y1="${m.floor + 3}" y2="${m.floor + 3}"/>`;
  const [scx, srx] = m.shadow ?? [(m.start.ankle[0] + m.start.toe[0]) / 2, 30];
  const shadow =
    m.floor === undefined
      ? ''
      : '<defs><radialGradient id="mv-g-shadow"><stop offset="0" class="ana-stop-sh0"/><stop offset="1" class="ana-stop-sh1"/></radialGradient></defs>' +
        `<ellipse class="mv__shadow" cx="${scx}" cy="${m.floor + 3}" rx="${srx}" ry="5"/>`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" class="mv" viewBox="${m.viewBox}" role="img" aria-label="${label}: schema del movimento, posizione iniziale e finale in loop">` +
    shadow +
    floor +
    (m.props ?? '') +
    `<line class="mv__trace" x1="${sx}" y1="${sy}" x2="${ex}" y2="${ey}"/>` +
    body(m, m.end, null, true) +
    body(m, m.start, m.end, false) +
    `</svg>`
  );
}
