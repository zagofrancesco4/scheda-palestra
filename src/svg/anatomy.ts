/**
 * Single front/back muscle map, original geometric drawing (polygons on a 100-unit-wide figure).
 * Built once as a template and cloned. Every muscle region is a <path data-m="…">;
 * the first path of each muscle carries id="<muscle>" (canonical ids from lib/muscles.ts).
 */
import type { MuscleId } from '../lib/muscles';
import { muscleLabel } from '../lib/muscles';

type Pt = readonly [number, number];
interface Region {
  m: MuscleId;
  pts: Pt[];
}

const W = 100;
const mirror = (pts: readonly Pt[]): Pt[] => pts.map(([x, y]) => [W - x, y] as const);
const d = (pts: readonly Pt[]): string => `M${pts.map((p) => p.join(',')).join('L')}Z`;

/** Left half of the body silhouette (mirrored for the right half). */
const SILHOUETTE: Pt[][] = [
  [
    [45, 24],
    [50, 24],
    [50, 34],
    [45, 34],
  ], // neck
  [
    [50, 32],
    [44, 32],
    [30, 37],
    [26, 43],
    [30, 60],
    [34, 82],
    [35, 100],
    [31, 110],
    [50, 112],
  ], // torso
  [
    [27, 41],
    [21, 45],
    [19, 60],
    [20, 83],
    [28, 83],
    [31, 62],
    [30, 49],
  ], // upper arm
  [
    [20, 82],
    [28, 82],
    [29, 94],
    [26, 114],
    [21, 114],
    [18, 96],
  ], // forearm
  [
    [21, 113],
    [26, 113],
    [26, 125],
    [23, 128],
    [20, 123],
  ], // hand
  [
    [31, 106],
    [50, 108],
    [50, 118],
    [48, 128],
    [46, 148],
    [34, 148],
    [29, 126],
  ], // thigh
  [
    [34, 147],
    [46, 147],
    [45, 157],
    [35, 157],
  ], // knee
  [
    [35, 156],
    [45, 156],
    [46, 170],
    [44, 197],
    [38, 197],
    [35, 170],
  ], // shin
  [
    [38, 196],
    [44, 196],
    [45, 206],
    [35, 206],
  ], // foot
];

const FRONT: Region[] = [
  {
    m: 'trapezi',
    pts: [
      [45, 31],
      [35, 36],
      [45, 36],
    ],
  },
  {
    m: 'deltoidi_anteriori',
    pts: [
      [30, 38],
      [36, 38],
      [34, 48],
      [29, 57],
      [25, 57],
      [27, 47],
    ],
  },
  {
    m: 'deltoidi_laterali',
    pts: [
      [28, 40],
      [23, 44],
      [21, 54],
      [24, 57],
      [26, 47],
    ],
  },
  {
    m: 'pettorali',
    pts: [
      [37, 38],
      [49, 38],
      [49, 58],
      [41, 61],
      [33, 56],
      [35, 47],
    ],
  },
  {
    m: 'bicipiti',
    pts: [
      [25, 60],
      [30, 60],
      [30, 72],
      [28, 80],
      [23, 80],
      [21, 68],
    ],
  },
  {
    m: 'avambracci',
    pts: [
      [21, 84],
      [27, 84],
      [28, 94],
      [25, 111],
      [21, 111],
      [19, 96],
    ],
  },
  {
    m: 'core',
    pts: [
      [41, 63],
      [49, 62],
      [49, 103],
      [42, 101],
      [40, 84],
    ],
  },
  {
    m: 'core',
    pts: [
      [33, 60],
      [39, 63],
      [39, 84],
      [41, 99],
      [36, 98],
      [34, 82],
    ],
  },
  {
    m: 'quadricipiti',
    pts: [
      [31, 110],
      [42, 112],
      [44, 124],
      [45, 146],
      [40, 148],
      [34, 146],
      [30, 126],
    ],
  },
  {
    m: 'adduttori',
    pts: [
      [43, 112],
      [49, 118],
      [48, 128],
      [46, 139],
      [44, 124],
    ],
  },
  {
    m: 'polpacci',
    pts: [
      [42, 160],
      [45, 160],
      [44, 178],
      [42, 186],
      [40, 172],
    ],
  },
];

const BACK: Region[] = [
  {
    m: 'trapezi',
    pts: [
      [49, 27],
      [45, 28],
      [34, 37],
      [41, 43],
      [46, 56],
      [49, 66],
    ],
  },
  {
    m: 'romboidi',
    pts: [
      [35, 40],
      [41, 44],
      [46, 56],
      [39, 54],
    ],
  },
  {
    m: 'deltoidi_posteriori',
    pts: [
      [34, 38],
      [28, 40],
      [25, 48],
      [26, 56],
      [32, 48],
    ],
  },
  {
    m: 'deltoidi_laterali',
    pts: [
      [27, 41],
      [22, 45],
      [21, 54],
      [24, 56],
      [25, 47],
    ],
  },
  {
    m: 'tricipiti',
    pts: [
      [25, 59],
      [30, 59],
      [31, 72],
      [28, 81],
      [22, 81],
      [20, 68],
    ],
  },
  {
    m: 'avambracci',
    pts: [
      [21, 84],
      [27, 84],
      [28, 94],
      [25, 111],
      [21, 111],
      [19, 96],
    ],
  },
  {
    m: 'dorsali',
    pts: [
      [32, 52],
      [38, 56],
      [46, 59],
      [47, 74],
      [40, 86],
      [34, 82],
      [31, 64],
    ],
  },
  {
    m: 'lombari',
    pts: [
      [41, 87],
      [47, 77],
      [49, 77],
      [49, 103],
      [43, 103],
    ],
  },
  {
    m: 'core',
    pts: [
      [34, 84],
      [39, 88],
      [41, 102],
      [35, 100],
    ],
  },
  {
    m: 'abduttori',
    pts: [
      [31, 101],
      [37, 100],
      [44, 106],
      [32, 109],
    ],
  },
  {
    m: 'glutei',
    pts: [
      [32, 110],
      [45, 107],
      [49, 108],
      [49, 126],
      [42, 128],
      [33, 124],
      [30, 116],
    ],
  },
  {
    m: 'femorali',
    pts: [
      [31, 129],
      [42, 130],
      [47, 131],
      [46, 146],
      [36, 146],
      [31, 138],
    ],
  },
  {
    m: 'polpacci',
    pts: [
      [35, 158],
      [45, 158],
      [46, 169],
      [43, 185],
      [37, 185],
      [34, 169],
    ],
  },
];

function figure(regions: Region[], dx: number, label: string, seen: Set<string>): string {
  const sil = SILHOUETTE.flatMap((p) => [d(p), d(mirror(p))]).join('');
  const muscles = regions
    .flatMap((r) =>
      [r.pts, mirror(r.pts)].map((pts) => {
        const id = seen.has(r.m) ? '' : ` id="${r.m}"`;
        seen.add(r.m);
        return `<path${id} class="ana__m" data-m="${r.m}" d="${d(pts)}"/>`;
      }),
    )
    .join('');
  return (
    `<g transform="translate(${dx} 0)">` +
    `<ellipse class="ana__shadow" cx="50" cy="207" rx="24" ry="4.5"/>` +
    `<circle class="ana__sil" cx="50" cy="13" r="10"/><path class="ana__sil" d="${sil}"/>` +
    muscles +
    `<text class="ana__label" x="50" y="222" text-anchor="middle">${label}</text></g>`
  );
}

/**
 * Radial gradients (objectBoundingBox → each muscle gets its own volume, lit from top-centre).
 * Stop colours come from CSS classes (tokens). Ids are identical in every clone, so duplicates are harmless.
 */
const radial = (id: string, a: string, b: string, cy = 0.35): string =>
  `<radialGradient id="${id}" cx="0.5" cy="${cy}" r="0.75"><stop offset="0" class="${a}"/><stop offset="1" class="${b}"/></radialGradient>`;
const DEFS =
  '<defs>' +
  radial('ana-g-sil', 'ana-stop-sil0', 'ana-stop-sil1', 0.3) +
  radial('ana-g-base', 'ana-stop-b0', 'ana-stop-b1') +
  radial('ana-g-p', 'ana-stop-p0', 'ana-stop-p1') +
  radial('ana-g-s', 'ana-stop-s0', 'ana-stop-s1') +
  radial('ana-g-shadow', 'ana-stop-sh0', 'ana-stop-sh1', 0.5) +
  '</defs>';

const MARKUP = (() => {
  const seen = new Set<string>();
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" class="ana" viewBox="0 0 216 228" role="img">` +
    DEFS +
    figure(FRONT, 0, 'FRONT', seen) +
    figure(BACK, 116, 'BACK', seen) +
    `</svg>`
  );
})();

let template: SVGSVGElement | null = null;

/** Clone of the single anatomy map with primary/secondary muscles highlighted. */
export function anatomy(
  primary: readonly string[],
  secondary: readonly string[],
  withIds = true,
): SVGSVGElement {
  template ??= new DOMParser().parseFromString(MARKUP, 'image/svg+xml')
    .documentElement as unknown as SVGSVGElement;
  const el = document.importNode(template, true);
  const p = new Set(primary);
  const s = new Set(secondary.filter((m) => !p.has(m)));
  el.querySelectorAll<SVGPathElement>('[data-m]').forEach((path) => {
    const m = path.dataset['m'] ?? '';
    if (p.has(m)) path.classList.add('is-p');
    else if (s.has(m)) path.classList.add('is-s');
    if (!withIds) path.removeAttribute('id');
  });
  const list = (ms: Iterable<string>): string => [...ms].map(muscleLabel).join(', ') || '—';
  el.setAttribute('aria-label', `Mappa muscolare. Primari: ${list(p)}. Secondari: ${list(s)}.`);
  return el;
}
