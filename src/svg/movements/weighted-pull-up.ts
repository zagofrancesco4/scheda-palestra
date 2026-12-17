import type { Movement } from './engine';

/** Dead hang → chin over bar, plate on dip belt. */
export const weightedPullUp: Movement = {
  viewBox: '0 -55 200 220',
  belt: true,
  props:
    '<line class="mv__prop" x1="50" x2="150" y1="-20" y2="-20"/><line class="mv__prop mv__prop--thin" x1="54" x2="54" y1="-50" y2="-20"/><line class="mv__prop mv__prop--thin" x1="146" x2="146" y1="-50" y2="-20"/>',
  start: {
    head: [103, 27],
    shoulder: [100, 40],
    elbow: [100, 11],
    hand: [100, -18],
    load: [104, 120],
    hip: [100, 92],
    knee: [97, 134],
    ankle: [60, 150],
    toe: [56, 160],
  },
  end: {
    head: [105, -27],
    shoulder: [100, -12],
    elbow: [84, 8],
    hand: [100, -18],
    load: [100, 68],
    hip: [96, 40],
    knee: [93, 82],
    ankle: [56, 98],
    toe: [52, 108],
  },
};
