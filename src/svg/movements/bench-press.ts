import type { Movement } from './engine';

/** Supine, feet planted: lockout over shoulders → touch on lower sternum. */
export const benchPress: Movement = {
  viewBox: '0 -5 200 220',
  floor: 165,
  dur: 3,
  shadow: [100, 70],
  props:
    '<rect class="mv__bench" x="28" y="128" width="96" height="7"/>' +
    '<line class="mv__prop mv__prop--thin" x1="40" x2="40" y1="135" y2="168"/>' +
    '<line class="mv__prop mv__prop--thin" x1="112" x2="112" y1="135" y2="168"/>',
  start: {
    head: [46, 118],
    shoulder: [60, 122],
    elbow: [62, 93],
    hand: [64, 64],
    load: [64, 62],
    hip: [110, 123],
    knee: [150, 116],
    ankle: [158, 160],
    toe: [172, 162],
  },
  end: {
    head: [46, 118],
    shoulder: [60, 122],
    elbow: [50, 137],
    hand: [70, 109],
    load: [71, 107],
    hip: [110, 123],
    knee: [150, 116],
    ankle: [158, 160],
    toe: [172, 162],
  },
};
