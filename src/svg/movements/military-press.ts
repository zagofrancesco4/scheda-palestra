import type { Movement } from './engine';

/** Standing strict press: clavicle → lockout over mid-foot, head through. */
export const militaryPress: Movement = {
  viewBox: '0 -40 200 220',
  floor: 180,
  start: {
    head: [102, 28],
    shoulder: [100, 41],
    elbow: [113, 62],
    hand: [114, 38],
    load: [114, 37],
    hip: [98, 93],
    knee: [100, 136],
    ankle: [100, 180],
    toe: [117, 180],
  },
  end: {
    head: [104, 28],
    shoulder: [100, 41],
    elbow: [103, 12],
    hand: [104, -15],
    load: [104, -17],
    hip: [98, 93],
    knee: [100, 136],
    ankle: [100, 180],
    toe: [117, 180],
  },
};
