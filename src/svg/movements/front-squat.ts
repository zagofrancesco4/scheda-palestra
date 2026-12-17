import type { Movement } from './engine';

/** Front rack, upright torso, knees forward. Bar stays over mid-foot. */
export const frontSquat: Movement = {
  viewBox: '0 -25 200 220',
  floor: 180,
  start: {
    head: [102, 28],
    shoulder: [100, 41],
    elbow: [128, 50],
    hand: [114, 44],
    load: [114, 46],
    hip: [98, 93],
    knee: [102, 136],
    ankle: [100, 180],
    toe: [117, 180],
  },
  end: {
    head: [112, 90],
    shoulder: [108, 103],
    elbow: [136, 111],
    hand: [121, 106],
    load: [121, 108],
    hip: [88, 151],
    knee: [130, 146],
    ankle: [100, 180],
    toe: [117, 180],
  },
};
