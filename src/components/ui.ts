import { h } from './dom';
import type { Child } from './dom';

/** Section header: "LABEL ———— aside". */
export const sectionHead = (label: string, aside?: Child): HTMLElement =>
  h(
    'div',
    { class: 'section-head' },
    h('h2', { class: 'section-head__label' }, label),
    aside ? h('span', { class: 'section-head__aside' }, aside) : null,
  );

/** Big numeric stat with a small label above. */
export const stat = (label: string, value: Child, unit?: string): HTMLElement =>
  h(
    'div',
    { class: 'stat' },
    h('dt', { class: 'stat__label' }, label),
    h('dd', { class: 'stat__value' }, value, unit ? h('small', null, unit) : null),
  );

export const statRow = (...stats: HTMLElement[]): HTMLElement =>
  h('dl', { class: 'stat-row' }, ...stats);
