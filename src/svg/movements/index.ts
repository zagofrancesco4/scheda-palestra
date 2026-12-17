import type { Movement } from './engine';
import { movementSvg } from './engine';
import { svg } from '../../components/dom';
import { frontSquat } from './front-squat';
import { rdl } from './rdl';
import { militaryPress } from './military-press';
import { weightedPullUp } from './weighted-pull-up';
import { barbellRow } from './barbell-row';
import { benchPress } from './bench-press';

/** Animated schemes exist only for the 6 main lifts, keyed by block id. */
const MOVEMENTS: Record<string, Movement> = {
  'front-squat': frontSquat,
  rdl,
  'military-press': militaryPress,
  'weighted-pull-up': weightedPullUp,
  'barbell-row': barbellRow,
  'bench-press': benchPress,
};

export const hasMovement = (blockId: string): boolean => Object.hasOwn(MOVEMENTS, blockId);

export function movement(blockId: string, label: string): SVGSVGElement | null {
  const m = MOVEMENTS[blockId];
  if (!m) return null;
  const el = svg(movementSvg(m, label));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) el.pauseAnimations();
  return el;
}
