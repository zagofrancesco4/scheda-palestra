import type { Movement } from './engine';

/** Bent over ~25°, torso fixed, bar from hang to lower belly. */
export const barbellRow: Movement = {
  viewBox: '0 -25 200 220',
  floor: 180,
  start: {
    head: [131, 84],
    shoulder: [120, 90],
    elbow: [120, 118],
    hand: [120, 145],
    load: [120, 147],
    hip: [72, 108],
    knee: [104, 138],
    ankle: [100, 180],
    toe: [117, 180],
  },
  end: {
    head: [131, 84],
    shoulder: [120, 90],
    elbow: [97, 83],
    hand: [94, 114],
    load: [96, 116],
    hip: [72, 108],
    knee: [104, 138],
    ankle: [100, 180],
    toe: [117, 180],
  },
};
