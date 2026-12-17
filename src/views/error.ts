import { h } from '../components/dom';
import { SchedaError } from '../lib/validate';

export function renderError(err: unknown): HTMLElement {
  const issues =
    err instanceof SchedaError ? err.issues : [err instanceof Error ? err.message : String(err)];
  return h(
    'div',
    { class: 'view view--error', role: 'alert' },
    h('p', { class: 'eyebrow' }, 'ERROR · DATA'),
    h('h1', { class: 'display' }, 'SCHEDA.JSON'),
    h(
      'p',
      { class: 'lead' },
      `${issues.length} ${issues.length === 1 ? 'problema' : 'problemi'} in public/data/scheda.json`,
    ),
    h(
      'ol',
      { class: 'issues' },
      issues.map((i) => h('li', null, h('code', null, i))),
    ),
  );
}

export const renderNotFound = (): HTMLElement =>
  h(
    'div',
    { class: 'view' },
    h('p', { class: 'eyebrow' }, '404'),
    h('h1', { class: 'display' }, 'NOT FOUND'),
    h('a', { class: 'btn', href: '#/' }, 'WEEK →'),
  );
