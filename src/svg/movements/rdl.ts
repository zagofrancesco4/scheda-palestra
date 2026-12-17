import type { Movement } from './engine';

/** Hip hinge, soft knees, bar dragged along the legs to mid-shin. */
export const rdl: Movement = {
  viewBox: '0 -25 200 220',
  floor: 180,
  start: {
    head: [102, 28],
    shoulder: [100, 41],
    elbow: [101, 70],
    hand: [103, 97],
    load: [104, 99],
    hip: [98, 93],
    knee: [102, 136],
    ankle: [100, 180],
    toe: [117, 180],
  },
  end: {
    head: [127, 81],
    shoulder: [116, 90],
    elbow: [114, 118],
    hand: [112, 144],
    load: [111, 146],
    hip: [70, 110],
    knee: [106, 137],
    ankle: [100, 180],
    toe: [117, 180],
  },
};
